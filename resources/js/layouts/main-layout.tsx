import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { type BreadcrumbItem } from '@/types';
import { useState, type ReactNode } from 'react';
import { ArrowRightStartOnRectangleIcon, Bars3Icon, BellIcon, ChatBubbleBottomCenterIcon, Cog6ToothIcon, QuestionMarkCircleIcon, UserCircleIcon, UsersIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { Link } from '@inertiajs/react';
import { LockIcon, UserIcon } from 'lucide-react';

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export default ({ children }) => {

    const [openSidebar, setOpeniSidebar] = useState(false);

    return (
        <>
            <div>
                <div className="flex justify-between items-center px-4 py-2">
                    <Bars3Icon
                        className="h-7 w-7 cursor-pointer"
                        onClick={() => {
                            setOpeniSidebar(true);
                        }}
                    />
                    <img className='relative hidden dark:block top-1' src="/text-logo.png" />
                    <img className='relative block dark:hidden top-1' src="/logo.png" />
                    <div></div>
                </div>
                <div>{children}</div>
            </div>
            {openSidebar && (
                <div className="sidebar dark:bg-gray-900 fixed top-0 h-screen w-96 border border-1 border-r bg-white p-12">
                    <div>
                        <XMarkIcon
                            onClick={() => {
                                setOpeniSidebar(false);
                            }}
                            className="absolute top-0 right-0 m-6 h-6 w-6 cursor-pointer"
                        />
                    </div>
                    <div>
                        <div className="flex items-center justify-center gap-6">
                            <img src="https://avatar.iran.liara.run/public" className="h-20 w-20 rounded-full bg-gray-50" />
                            <div>
                                <h1>John Doe</h1>
                                <p className="text-gray-500">24 . Male . NYC</p>
                            </div>
                        </div>
                        <div className="mt-8 flex w-full flex-col justify-center">
                            <Link href="/" className="flex w-full items-center gap-4 rounded px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                                <LockIcon className="h-5 w-5"></LockIcon>
                                Login
                            </Link>
                            <Link href="/register" className="flex w-full items-center gap-4 rounded px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                                <UserCircleIcon className="h-5 w-5"></UserCircleIcon>
                                Registration
                            </Link>
                            <Link href="/matches" className="flex w-full items-center gap-4 rounded px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                                <UsersIcon className="h-5 w-5"></UsersIcon>
                                Matches
                            </Link>
                            <Link href="/matches/match1" className="flex w-full items-center gap-4 rounded px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                                <UserIcon className="h-5 w-5"></UserIcon>
                                Match Profile
                            </Link>
                            <Link href="/chatrooms" className="flex w-full items-center gap-4 rounded px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                                <ChatBubbleBottomCenterIcon className="h-5 w-5"></ChatBubbleBottomCenterIcon>
                                Chat
                            </Link>
                            <Link href="/notifications" className="flex w-full items-center gap-4 rounded px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                                <BellIcon className="h-5 w-5"></BellIcon>
                                Notifications
                            </Link>
                            <Link href="/questionnaire" className="flex w-full items-center gap-4 rounded px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                                <QuestionMarkCircleIcon className="h-5 w-5"></QuestionMarkCircleIcon>
                                Questionnaire
                            </Link>
                            <Link href="/account" className="flex w-full items-center gap-4 rounded px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                                <Cog6ToothIcon className="h-5 w-5"></Cog6ToothIcon>
                                Account
                            </Link>
                            <Link href="/logout" className="flex w-full items-center gap-4 rounded px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                                <ArrowRightStartOnRectangleIcon className="h-5 w-5"/>
                                Log out
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
