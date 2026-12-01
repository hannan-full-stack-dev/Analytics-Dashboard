import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Overview from './pages/Overview';
import Orders from './pages/Orders';
import Customers from './pages/Customers';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="overview" element={<Overview />} />
        <Route path="orders" element={<Orders />} />
        <Route path="customers" element={<Customers />} />
        <Route path="*" element={
          <div className="flex items-center justify-center h-screen">
            <p className="text-muted-foreground">404 - Page not found</p>
          </div>
        } />
      </Route>
    </Routes>
  );
}

export default App;