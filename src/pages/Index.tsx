import Footer from "../components/Footer"
import CTA from "../components/landingPage/CTA"
import Features from "../components/landingPage/Features"
import Hero from "../components/landingPage/Hero"
import Showcase from "../components/landingPage/Showcase"
import NavBar from "../components/NavBar"

const Index = () => {
  return (
    <div className="flex min-h-screen flex-col instrument-sans">
        <NavBar />
        <main className="flex min-h-screen flex-col">
            <Hero />
            <Features />
            <Showcase />
            <CTA />
        </main>
        <Footer />
    </div>
  )
}

export default Index