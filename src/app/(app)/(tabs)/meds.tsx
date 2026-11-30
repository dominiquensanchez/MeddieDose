import { ComingSoon } from '@/components/ComingSoon';

export default function MyMeds() {
  return (
    <ComingSoon
      title="MyMeds"
      subtitle="Your medications and refills."
      icon="pill"
      next="Next up: add a medication, set its dose times and track refills."
    />
  );
}
