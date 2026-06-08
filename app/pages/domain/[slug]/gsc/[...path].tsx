import { GetServerSideProps } from 'next';

export const getServerSideProps: GetServerSideProps = async (context) => {
   const slug = context.params?.slug as string;
   const path = context.params?.path as string[];
   const subPath = path ? `/${path.join('/')}` : '/overview';
   return {
      redirect: { destination: `/domain/${slug}/gsc-panel${subPath}`, permanent: true },
   };
};

export default function Redirect() { return null; }
