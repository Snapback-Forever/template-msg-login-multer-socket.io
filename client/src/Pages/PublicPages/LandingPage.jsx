import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';

import React, { useState } from 'react'

import LoginModal from '../../ComponentsForPages/publicComponents/LoginModal';
import TermsModal from '../../ComponentsForPages/publicComponents/TermsModal';
import RegisterModal from '../../ComponentsForPages/publicComponents/RegisterModal';

const LandingPage = () => {

  const [openLogin, setOpenLogin] = useState(false)
  const [openTerms, setOpenTerms] = useState(false)
  const [openRegister, setOpenRegister] = useState(false)

  return (
    <>

      <div>

        <Navbar collapseOnSelect expand="lg" className="bg-body-tertiary">
          <Container>
            <Navbar.Brand href="#home">SnapBack Productions</Navbar.Brand>
            <Navbar.Toggle aria-controls="responsive-navbar-nav" />
            <Navbar.Collapse id="responsive-navbar-nav">
              <Nav>
                <button className="rounded" style={{ width: "35vw", background: "goldenRod", margin: "1vh" }} onClick={() => setOpenLogin(true)}>Login</button>
                <button className="rounded" style={{ width: "35vw", background: "goldenRod", margin: "1vh" }} onClick={() => setOpenTerms(true)}>Register</button>
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>

      </div>


      <div className='w-full bg-black flex flex-col justify-center items-center' style={{ height: "92.5%" }}>

        <h1 style={{ color: "whiteSmoke" }}>SnapBack Template</h1>
        <h2 style={{ color: "whitesmoke", textAlign: "center", padding: "2vw"  }}>In This Template I have provided front end back end, login and private messages. The messages are running through Socket.io. Plus it is running through Multer So it allows you to Upload a photo, video, audio, or file directly into your MongoDB as chunks.</h2> 
       
        

      </div>

      <dialog open={openLogin}>
        <LoginModal openLogin={openLogin} setOpenLogin={setOpenLogin} openTerms={openTerms} setOpenTerms={setOpenTerms} />
      </dialog>

      <dialog open={openTerms}>
        <TermsModal openLogin={openLogin} setOpenLogin={setOpenLogin} openTerms={openTerms} setOpenTerms={setOpenTerms} openRegister={openRegister} setOpenRegister={setOpenRegister} />
      </dialog>

      <dialog open={openRegister}>
        <RegisterModal openLogin={openLogin} setOpenLogin={setOpenLogin} openTerms={openTerms} setOpenTerms={setOpenTerms} openRegister={openRegister} setOpenRegister={setOpenRegister} />
      </dialog>

    </>
  )
}

export default LandingPage
