import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from 'react-query';
import Home from '../../pages/index';

const routerPush = jest.fn();
jest.mock('next/router', () => ({
   useRouter: () => ({
      push: routerPush,
      pathname: '/',
      asPath: '/',
      query: {},
      replace: jest.fn(),
   }),
}));

describe('Home Page', () => {
   const queryClient = new QueryClient();
   it('Renders without crashing', async () => {
      render(
          <QueryClientProvider client={queryClient}>
              <Home />
          </QueryClientProvider>,
      );
      // console.log(prettyDOM(renderer.container.firstChild));
      expect(await screen.findByRole('main')).toBeInTheDocument();
      expect(screen.queryByTestId('adddomain_modal')).not.toBeInTheDocument();
   });
   it('Should render the dashboard, not redirect.', async () => {
      render(
         <QueryClientProvider client={queryClient}>
            <Home />
         </QueryClientProvider>,
      );
      expect(await screen.findByRole('main')).toBeInTheDocument();
   });
});
