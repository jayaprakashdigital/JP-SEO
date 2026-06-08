import { GetServerSideProps } from 'next';

export const getServerSideProps: GetServerSideProps = async (context) => {
   const slug = context.params?.slug as string;
   return {
      redirect: { destination: `/domain/${slug}/search-console/performance`, permanent: true },
   };
};

export default function Redirect() { return null; }
