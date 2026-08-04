import { useNavigate } from "react-router-dom"
import Footer from "../../components/Footer"
import Header from "../../components/Header"
import { Button } from "react-bootstrap"

function Home () {
    const nav = useNavigate()
    return (
        <>
        <Header />
            <h1>TRANG CHỦ</h1>
            <Button variant="primary" onClick={() => nav("/login")}>Login</Button>
        <Footer />
        </>
    )
}

export default Home