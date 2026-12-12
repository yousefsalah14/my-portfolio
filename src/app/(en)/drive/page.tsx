import { DrivePage, driveMetadata } from "@/components/drive/drive-page";

export const metadata = driveMetadata("en");

export default function Drive() {
  return <DrivePage locale="en" />;
}
