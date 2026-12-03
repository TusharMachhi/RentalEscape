import MissingApiPage from "../../components/common/MissingApiPage.jsx";
export default function PayoutsPage() { return <MissingApiPage title="Payouts" description="Track what the platform owes hosts and which transfers have settled." missing={["Payout model and lifecycle", "Admin-authorized payout list and detail API", "Payout creation, approval, and reconciliation actions"]}/>; }
