import { useState } from 'react';
import JobList from '../components/JobList';
import PaginationBar from '../components/PaginationBar';
import { useJobList } from '../lib/graphql/hooks';
const PAGE_SIZE = 5;

function HomePage() {
  const [currentPage, setCurrentPage] = useState(1);
  const offset = (currentPage - 1) * PAGE_SIZE;
  const {jobs} = useJobList(PAGE_SIZE, offset);
  const totalCount = jobs?.totalCount || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);



  return (
    <div>
      <h1 className="title">
        Job Board
      </h1>
      <PaginationBar currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      <JobList jobs={jobs?.items || []} />
    </div>
  );
}

export default HomePage;
