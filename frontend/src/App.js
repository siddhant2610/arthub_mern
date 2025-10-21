import logo from './logo.svg';
import './App.css';
import {BrowserRouter as Router,Routes,Route} from 'react-router-dom'
import UserRegister from './components/UserRegister';
import HomePage from './components/HomePage';
import LoginPage from './components/LoginPage';
import Category from './components/Category';

import Purchase from './components/Purchase';
import Review from './components/Review';
import UserProfile from './components/UserProfile';
import Navbar from './components/Navbar';
// import UserProfile from './components/UserProfile';
import Abouts from './components/Abouts';



// Artist



import Community from './components/Community';
import InventoryDashboard from './components/InventoryDashboard';




function App() {
  return (
    <>
     <Router>
      <Navbar/>
      

      <Routes>

        <Route path='/' element={<HomePage/>}/>

        <Route path='/register' element={<UserRegister/>}/>


        <Route path='/login' element={<LoginPage/>}/>

        <Route path='/art-category' element={<Category/>}/>

      

        <Route path='/art-purchase/:title' element={<Purchase/>}/>

        <Route path="/review/:productId" element={<Review />} />


        {/* <Route path='/user-profile' element={<UserProfile/>}/> */}
        <Route path='/user-profile' element={<UserProfile/>}/>

        
        {/* Artist */}
        
        
        
        <Route path='/community' element={<Community/>}/>
        <Route path='/inventry' element={<InventoryDashboard/>}/>
        <Route path='/navbar' element={<Navbar/>}/>

        <Route path='/about' element={<Abouts/>}/>






      </Routes>

    </Router>

    </>
  );
}

export default App;
