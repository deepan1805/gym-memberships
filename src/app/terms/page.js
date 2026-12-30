export const metadata = {
  title: 'Terms',
};

export default function TermsPage() {
  return (
    <>
      <div className="page-head">
        <div className="container">
          <h1>Terms of membership</h1>
          <p className="mb-0">Template: have it reviewed before publishing</p>
        </div>
      </div>
      <section>
        <div className="container">
          <ul>
            <li>Memberships are personal and non-transferable.</li>
            <li>State your refund and freeze rules here before taking payments.</li>
            <li>Tell a trainer about any medical condition before exercising.</li>
            <li>Follow gym safety rules and re-rack equipment.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
