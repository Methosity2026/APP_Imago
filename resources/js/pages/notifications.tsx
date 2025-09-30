import { CardNotifications } from '@/components/card-notifications';
import { notificationsData } from '@/data/notifications';
import MainLayout from '@/layouts/main-layout';

export default function Notifications() {
    return (
        <MainLayout>
            <div className="min-h-screen bg-gray-50 p-4">
                <CardNotifications notifications={notificationsData} />
            </div>
        </MainLayout>
    );
}
