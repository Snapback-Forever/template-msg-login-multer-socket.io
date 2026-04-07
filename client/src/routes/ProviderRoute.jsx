import { Navigate,  Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const ProviderRouter = ()=> {

    const isLogin = useSelector( state => state.auth.isLogin )
    const admin = useSelector( state => state.auth.user.admin)
    const isCompany = useSelector( state => state.auth.user.isCompany)

    return (

        isLogin && !admin && isCompany ? <Outlet /> : 
        isLogin && admin && !isCompany ?  <Navigate to="/adminLanding" />: 
        isLogin && !admin && !isCompany ? <Navigate to="/profilePage" /> : 
        !isLogin && !admin && !isCompany ? <Navigate to="/" /> : <></>
        
    )   
}

export default ProviderRouter