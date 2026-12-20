import { Questions, CallToAction } from '../sections';
export const metadata = { title: 'FAQ' };
export default function Page() {
  return (
    <>
      <Questions page />
      <CallToAction />
    </>
  );
}
