import AmzGuide from "@/components/amz-guide"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Guide — GreenCat777",
  description: "Private guide.",
  robots: { index: false, follow: false },
}

export default function AmzGuidePage() {
  return <AmzGuide />
}
