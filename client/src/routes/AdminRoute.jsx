import { Navigate,  Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const AdminRoute = ()=> {

    const isLogin = useSelector( state => state.auth.isLogin )
    const admin = useSelector( state => state.auth.user.admin)
    const isCompany = useSelector( state => state.auth.user.isCompany)

    return (

        isLogin && !admin && isCompany ? <Navigate to="/providerLanding" /> :
        isLogin && admin && !isCompany ? <Outlet /> : 
        isLogin && !admin && !isCompany ? <Navigate to="/profilePage" /> : 
        !isLogin && !admin && !isCompany ? <Navigate to="/" /> : <></>
        
    )   
}

export default AdminRoute