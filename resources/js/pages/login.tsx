import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { CardLogin } from "@/components/card-login"

export default function Login() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <CardLogin/>
        </>
    );
}
