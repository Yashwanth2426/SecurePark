import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login      from './pages/Login';
import Register   from './pages/Register';
import Dashboard  from './pages/Dashboard';
import Nearby     from './pages/Nearby';
import OtpVerify  from './pages/OtpVerify';

// protect routes — redirect to login if not logged in
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"        element={<Navigate to="/login" />} />
        <Route path="/login"   element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={
          <PrivateRoute><Dashboard /></PrivateRoute>
        }/>
        <Route path="/nearby" element={
          <PrivateRoute><Nearby /></PrivateRoute>
        }/>
        <Route path="/otp" element={
          <PrivateRoute><OtpVerify /></PrivateRoute>
        }/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;