import { GetServerSideProps } from 'next';

export const getServerSideProps: GetServerSideProps = async () => {
   return {
      redirect: { destination: '/domains', permanent: true },
   };
};

export default function Redirect() { return null; }
