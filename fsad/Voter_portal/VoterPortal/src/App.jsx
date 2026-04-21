import React from "react";
import Landing from "./pages/Landing";
import About from "./pages/about";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Candidates from "./pages/Candidates";
import Vote from "./pages/Vote";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"           element={<Landing />} />
          <Route path="/about"      element={<About />} />
          <Route path="/login"      element={<Login />} />
          <Route path="/register"   element={<Register />} />
          <Route path="/candidates" element={<Candidates />} />
          <Route path="/vote"       element={<Vote />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
