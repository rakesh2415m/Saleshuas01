import { can, requireAdmin } from "@/lib/auth";
import { getPricing } from "@/lib/content";
import { savePricing } from "../../actions/settings";
import ActionForm from "../../ActionForm";

export const metadata = { title: "Prices" };

const N = ({ name, label, v, hint }: { name: string; label: string; v: number | null; hint?: string }) => (
  <label>{label}{hint && <span className="h">{hint}</span>}<input name={name} inputMode="numeric" defaultValue={v ?? ""} required /></label>
);

export default async function PricesPage() {
  await requireAdmin(can.prices);
  const p = await getPricing();
  return (
    <>
      <div className="adm-top"><div><h1>Prices</h1><p>What the website shows on the home, pricing, product and broker pages. All amounts in ₹, per month unless stated. Change the same prices in the Saleshaus console so bills match.</p></div></div>
      <ActionForm action={savePricing} submit="Save prices">
        <fieldset>
          <legend>Founding offer</legend>
          <label className="inline"><input type="checkbox" name="fEnabled" defaultChecked={p.founding.enabled} />Show founding prices on the website</label>
          <div className="row">
            <N name="fSlots" label="Founding builders" v={p.founding.slotsTotal} />
            <N name="fTaken" label="Places taken so far" v={p.founding.slotsTaken} hint="Not shown yet" />
            <N name="fLock" label="Locked for (years)" v={p.founding.lockYears} />
          </div>
          <div className="row">
            <N name="fClose" label="Close, per user" v={p.founding.close} />
            <N name="fKeys" label="Keys, per user" v={p.founding.keys} />
            <N name="fBoth" label="Close + Keys, per user" v={p.founding.both} />
            <N name="fCp" label="Channel partners" v={p.founding.channelPartners} />
          </div>
        </fieldset>
        <fieldset>
          <legend>Standard prices by team size (per user)</legend>
          {p.tiers.map((t, i) => (
            <div className="row" key={i}>
              <N name={`t${i}min`} label="From users" v={t.min} />
              {i < 2 ? <N name={`t${i}max`} label="To users" v={t.max} /> : <label>To users<input disabled value="and more" /></label>}
              <N name={`t${i}close`} label="Close" v={t.close} />
              <N name={`t${i}keys`} label="Keys" v={t.keys} />
              <N name={`t${i}both`} label="Close + Keys" v={t.both} />
            </div>
          ))}
          <div className="row">
            <N name="minClose" label="Minimum users, Close" v={p.minUsers.close} />
            <N name="minKeys" label="Minimum users, Keys" v={p.minUsers.keys} />
            <N name="yearlyMonths" label="Yearly plan charges (months)" v={p.yearlyMonthsCharged} hint="10 = 2 months free" />
            <N name="quarterlyOff" label="Quarterly discount (%)" v={p.quarterlyDiscount ?? 5} />
          </div>
          <label className="inline"><input type="checkbox" name="keysOnSale" defaultChecked={p.keysOnSale} />Keys is on sale (turns off &quot;Coming soon&quot;)</label>
        </fieldset>
        <fieldset>
          <legend>Add-ons</legend>
          <div className="row">
            <N name="cp" label="Channel partners" v={p.channelPartners} />
            <N name="freeLeads" label="Free stored leads" v={p.freeLeads} />
            <N name="extraLeads" label="Per extra lead, one time (₹)" v={p.extraLeadPrice} hint="0.25 = 25 paise" />
            <N name="onboarding" label="Onboarding (one time)" v={p.onboarding} />
          </div>
        </fieldset>
        <fieldset>
          <legend>Brokers</legend>
          <div className="row">
            <N name="bFirm" label="Broker firm, per user" v={p.broker.firmPerUser} />
            <N name="bMin" label="Broker firm minimum users" v={p.broker.firmMinUsers} />
            <N name="bAgent" label="Individual agent" v={p.broker.agent} />
          </div>
        </fieldset>
        <fieldset>
          <legend>Credits</legend>
          {[0, 1, 2, 3].map((i) => (
            <div className="row" key={i}>
              <N name={`pk${i}p`} label={`Pack ${i + 1} price`} v={p.credits.packs[i]?.price ?? 0} hint={i === 0 ? "0 hides a pack" : undefined} />
              <N name={`pk${i}c`} label="Credits" v={p.credits.packs[i]?.credits ?? 0} />
            </div>
          ))}
          <div className="row">
            <N name="trialB" label="Free credits, builders" v={p.credits.trialBuilder} />
            <N name="trialP" label="Free credits, brokers" v={p.credits.trialBroker} />
            <N name="emailsPer" label="Emails per credit" v={p.credits.emailsPerCredit} />
          </div>
        </fieldset>
      </ActionForm>
    </>
  );
}
