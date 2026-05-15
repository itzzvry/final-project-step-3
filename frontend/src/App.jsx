import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Feed from "./pages/Feed";
import News from "./pages/News"
import Inbox from "./pages/Inbox";

const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem("token");
    return token ? children : <Navigate to="/login" />;
};

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/feed" element={
                    <PrivateRoute>
                        <Feed />
                    </PrivateRoute>
                } />
                <Route path="/News" element={<News/>}/>
                <Route path="/" element={<Navigate to="/feed" />} />
                <Route path="/inbox" element={<Inbox/>}/>
            </Routes>
        </Router>
    );
}

export default App;