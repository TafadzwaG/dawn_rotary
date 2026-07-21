import { ImgHTMLAttributes } from 'react';

export default function AppLogoIcon({ className, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
    return (
        <img
            src="/images/rotary-harare-dawn.png"
            alt="Rotary Harare Dawn"
            className={className}
            {...props}
        />
    );
}
