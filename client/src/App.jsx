
import { Routes, Route } from 'react-router-dom';
import { Toaster } from "react-hot-toast"

import AdminRoute from './routes/AdminRoute';
import PrivateRoute from './routes/PrivateRoute';
import PublicRoute from './routes/PublicRoute';
import ProviderRouter from './routes/ProviderRoute';

// public routes
import LandingPage from './Pages/PublicPages/LandingPage';
import Footer from './Pages/Footer';


// Private Routes
import ProfilePage from './Pages/PrivatePages/ProfilePage';
import MessagePage from './Pages/PrivatePages/MessagePage';


// provider Routes
import ProviderLanding from './Pages/ProviderPages/ProviderLanding';

// Admin Routes 


const App = () => {

  return (

    <>

      <div style={{ width: "100vw", height: "92vh", overflowY: "scroll" }} className='scrollBar'>

        <Routes>

          {/* PUBLIC */}
          <Route element={<PublicRoute />}>
            <Route path="/" element={<LandingPage />} />
            
          </Route>

          {/* ADMIN */}
          <Route element={<AdminRoute />}>

          </Route>

          {/* PROVIDER */}
          <Route element={<ProviderRouter />}>
            <Route path="/providerLanding" element={<ProviderLanding />} />
         
          </Route>

          {/* PRIVATE */}
          <Route element={<PrivateRoute />}>

            <Route path="/profilePage" element={<ProfilePage />} />
            <Route path="/messagePage/:userId" element={<MessagePage />} />
         

          </Route>

        </Routes>

        <Toaster position="top-center" />

      </div>

      <Footer />

    </>

  )
}

export default App
