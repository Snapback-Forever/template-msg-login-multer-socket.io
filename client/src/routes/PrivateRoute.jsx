import { Navigate,  Outlet } from "react-router-dom";
import { useSelector } from "react-redux";



const PrivateRoute = ()=> {

  const isLogin = useSelector( state => state.auth.isLogin )
    const admin = useSelector( state => state.auth.user.admin)
    const isCompany = useSelector( state => state.auth.user.isCompany)

    return (

      isLogin && !admin && isCompany ? <Navigate to="/providerLanding" /> :
      isLogin && admin && !isCompany ? <Navigate to="/adminLanding" /> : 
      isLogin && !admin && !isCompany ? <Outlet /> : 
      !isLogin && !admin && !isCompany ? <Navigate to="/" /> : <></>

    )
    
}


export default PrivateRoute
