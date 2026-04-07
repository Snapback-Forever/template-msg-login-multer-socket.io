import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const PublicRoute = () => {

    const isLogin = useSelector(state => state.auth.isLogin)
    const admin = useSelector(state => state.auth.user.admin)
    const isCompany = useSelector(state => state.auth.user.isCompany)

    return (

        isLogin && !admin && isCompany ? <Navigate to="/providerLanding" /> :
        isLogin && admin ? <Navigate to="/adminLanding" /> :
            isLogin && !admin ? <Navigate to="/profilePage" /> :
                !isLogin && !admin ? <Outlet /> : <></>

    )
}


export default PublicRoute
