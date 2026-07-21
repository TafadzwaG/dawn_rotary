<?php

declare(strict_types=1);

namespace App\Http\Controllers\Concerns;

use App\Actions\Members\Concerns\InteractsWithMemberData;
use App\Models\EmergencyContact;
use App\Models\Member;
use App\Models\MemberAddress;
use App\Models\MemberContact;
use App\Models\MemberEmployment;
use App\Models\User;

trait PersistsNestedMemberRecords
{
    use InteractsWithMemberData;

    /**
     * @param  array<string, mixed>  $data
     */
    protected function persistContact(User $actor, Member $member, array $data): MemberContact
    {
        $attributes = $this->mapContactAttributes($data, $member, $actor);
        $attributes['created_by'] = $actor->id;

        /** @var MemberContact $contact */
        $contact = $member->contacts()->create($attributes);

        return $contact;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    protected function updateContactRecord(User $actor, MemberContact $contact, array $data): MemberContact
    {
        $attributes = $this->mapContactAttributes($data, $contact->member, $actor);
        $contact->update($attributes);

        return $contact->fresh();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    protected function persistAddress(User $actor, Member $member, array $data): MemberAddress
    {
        $attributes = $this->mapAddressAttributes($data, $member, $actor);
        $attributes['created_by'] = $actor->id;

        /** @var MemberAddress $address */
        $address = $member->addresses()->create($attributes);

        return $address;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    protected function updateAddressRecord(User $actor, MemberAddress $address, array $data): MemberAddress
    {
        $attributes = $this->mapAddressAttributes($data, $address->member, $actor);
        $address->update($attributes);

        return $address->fresh();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    protected function persistEmergencyContact(User $actor, Member $member, array $data): EmergencyContact
    {
        $attributes = $this->mapEmergencyContactAttributes($data, $member, $actor);
        $attributes['created_by'] = $actor->id;

        /** @var EmergencyContact $contact */
        $contact = $member->emergencyContacts()->create($attributes);

        return $contact;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    protected function updateEmergencyContactRecord(User $actor, EmergencyContact $contact, array $data): EmergencyContact
    {
        $attributes = $this->mapEmergencyContactAttributes($data, $contact->member, $actor);
        $contact->update($attributes);

        return $contact->fresh();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    protected function persistEmployment(User $actor, Member $member, array $data): MemberEmployment
    {
        $attributes = $this->mapEmploymentAttributes($data, $member, $actor);
        $attributes['created_by'] = $actor->id;

        /** @var MemberEmployment $employment */
        $employment = $member->employments()->create($attributes);

        if ($employment->is_current) {
            $this->unsetOtherCurrentEmployments($member, $actor, $employment->id);
        }

        return $employment;
    }

    /**
     * @param  array<string, mixed>  $data
     */
    protected function updateEmploymentRecord(User $actor, MemberEmployment $employment, array $data): MemberEmployment
    {
        $attributes = $this->mapEmploymentAttributes($data, $employment->member, $actor);
        $employment->update($attributes);

        if ($employment->is_current) {
            $this->unsetOtherCurrentEmployments($employment->member, $actor, $employment->id);
        }

        return $employment->fresh();
    }
}
