<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Public Registration
    |--------------------------------------------------------------------------
    |
    | When false, guest registration routes are disabled. Users must be
    | created by authorised administrators.
    |
    */
    'allow_public_registration' => (bool) env('HDRD_ALLOW_PUBLIC_REGISTRATION', false),
];
