import AccountDashboard from "@/components/account-dashboard"
import MainLayout from "@/layouts/main-layout"

// Type for photo from Imago MemberMedia API
interface MemberPhoto {
  IDMedia: number
  Caption: string
  MediaLink: string
  Media_Link?: string
  StatusCode: number
}

interface AccountProps {
  initialPhotos?: MemberPhoto[]
}

export default function Account({ initialPhotos = [] }: AccountProps) {
  return (
      <MainLayout>
          <AccountDashboard initialPhotos={initialPhotos} />
      </MainLayout>
  );
}
