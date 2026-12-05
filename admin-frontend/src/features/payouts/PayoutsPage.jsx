import { Wallet } from "lucide-react";
import PageHeader from "../../components/common/PageHeader.jsx";

export default function PayoutsPage() {
  return <><PageHeader eyebrow="FINANCE OPERATIONS" title="Payouts" description="Host transfers require a payout ledger and approved settlement policy."/><section className="panel payout-unavailable"><span className="empty-icon"><Wallet size={20}/></span><h2>Payout records are not available</h2><p>The current backend stores bookings and payment provider transactions, but has no payout model, host balance ledger, settlement schedule, or transfer integration. This page won’t display estimated balances or offer payout controls until those rules and external credentials are defined.</p><a className="button button-outline" href="/transactions">Review recorded transactions</a></section></>;
}
