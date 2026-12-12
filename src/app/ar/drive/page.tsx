import { DrivePage, driveMetadata } from "@/components/drive/drive-page";

export const metadata = driveMetadata("ar");

export default function ArabicDrive() {
  return <DrivePage locale="ar" />;
}
