import React from "react";
import Introduction from "./Introduction";
import MemberDashboard from "./MemberDashboard";
import ModeratorDashboard from "./ModeratorDashboard";
import AdminDashboard from "./AdminDashboard";

function Dashboard(props) {
    const { auth, currentUser, db, setTab } = props;

    return (
        <div className="dashboard">
            {!currentUser && <Introduction auth={auth} currentUser={currentUser} db={db} setTab={setTab} />}
            {currentUser && currentUser.roles.includes("MEMBER") && <MemberDashboard auth={auth} currentUser={currentUser} db={db} setTab={setTab} />}
            {currentUser && currentUser.roles.includes("MODERATOR") && <ModeratorDashboard auth={auth} currentUser={currentUser} db={db} setTab={setTab} />}
            {currentUser && currentUser.roles.includes("ADMIN") && <AdminDashboard auth={auth} currentUser={currentUser} db={db} setTab={setTab} />}

        </div>
    );
}

export default Dashboard;
