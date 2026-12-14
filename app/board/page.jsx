import Header from '../../components/Header.jsx';
import Board from '../../components/Board.jsx';
import Footer from '../../components/Footer.jsx';

export const metadata = { title: 'Crew board · AOTP Café (concept)' };

export default function BoardPage() {
  return (
    <>
      <Header solid />
      <Board />
      <Footer />
    </>
  );
}
