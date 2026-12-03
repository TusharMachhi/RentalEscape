import MissingApiPage from "../../components/common/MissingApiPage.jsx";
export default function UsersPage() { return <MissingApiPage title="Users" description="Manage traveler accounts and review account status." missing={["Admin-authorized paginated user list", "Account status filters and search", "User detail and account moderation endpoints"]}/>; }
