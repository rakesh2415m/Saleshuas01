import { can, requireAdmin } from "@/lib/auth";
import { getSite } from "@/lib/content";
import { saveSite } from "../../actions/settings";
import ActionForm from "../../ActionForm";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdmin(can.settings);
  const s = await getSite();
  const email = !!process.env.SES_FROM;
  return (
    <>
      <div className="adm-top"><div><h1>Settings</h1><p>Contact details, the offer bar, links and request alerts.</p></div></div>
      {!email && <div className="flash err">Email sending is not set up yet (SES_FROM), so alerts and thank-you emails are not sent. Requests are still saved here.</div>}
      <ActionForm action={saveSite} submit="Save settings">
        <fieldset>
          <legend>Contact details shown on the website</legend>
          <div className="row">
            <label>Email<input name="contactEmail" type="email" defaultValue={s.contactEmail} /></label>
            <label>Sales phone<input name="salesPhone" defaultValue={s.salesPhone} placeholder="+91 …" /></label>
            <label>WhatsApp<input name="whatsapp" defaultValue={s.whatsapp} placeholder="+91 …" /></label>
          </div>
          <label>Address<input name="address" defaultValue={s.address} /></label>
          <label>Onboarding time <span className="h">Shown on pricing and in FAQs</span><input name="onboardingTime" defaultValue={s.onboardingTime} /></label>
        </fieldset>
        <fieldset>
          <legend>Offer bar at the top of every page</legend>
          <label className="inline"><input type="checkbox" name="promoOn" defaultChecked={s.promoOn} />Show the offer bar</label>
          <label>Text<input name="promoText" defaultValue={s.promoText} maxLength={200} /></label>
        </fieldset>
        <fieldset>
          <legend>Requests</legend>
          <label>Send an alert for each new request to <span className="h">Separate emails with commas</span><input name="notifyEmails" defaultValue={s.notifyEmails} placeholder="you@saleshaus.in, sales@saleshaus.in" /></label>
          <label className="inline"><input type="checkbox" name="autoReply" defaultChecked={s.autoReply} />Send a thank-you email to people who ask for a demo</label>
        </fieldset>
        <fieldset>
          <legend>Links</legend>
          <label>CRM login page <span className="h">Where &quot;Log in&quot; in the header goes</span><input name="crmLoginUrl" defaultValue={s.crmLoginUrl} placeholder="https://app.saleshaus.in" /></label>
          <div className="row">
            <label>LinkedIn<input name="linkedin" defaultValue={s.linkedin} placeholder="https://" /></label>
            <label>Instagram<input name="instagram" defaultValue={s.instagram} placeholder="https://" /></label>
            <label>YouTube<input name="youtube" defaultValue={s.youtube} placeholder="https://" /></label>
          </div>
        </fieldset>
      </ActionForm>
    </>
  );
}
