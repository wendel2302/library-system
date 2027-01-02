import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import BookForm from './pages/BookForm';
import BookList from './pages/BookList';
import BorrowForm from './pages/BorrowForm';
import BorrowList from './pages/BorrowList';
import Dashboard from './pages/Dashboard';
import FineList from './pages/FineList';
import MemberDetails from './pages/MemberDetails';
import MemberForm from './pages/MemberForm';
import MemberList from './pages/MemberList';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="books" element={<BookList />} />
        <Route path="books/new" element={<BookForm />} />
        <Route path="books/:id/edit" element={<BookForm />} />
        <Route path="members" element={<MemberList />} />
        <Route path="members/new" element={<MemberForm />} />
        <Route path="members/:id" element={<MemberDetails />} />
        <Route path="members/:id/edit" element={<MemberForm />} />
        <Route path="borrows" element={<BorrowList />} />
        <Route path="borrows/new" element={<BorrowForm />} />
        <Route path="fines" element={<FineList />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
