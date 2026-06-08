import { fireEvent, render, screen } from '@testing-library/react';
import DomainItem from '../../components/domains/DomainItem';
import { dummyDomain } from '../../__mocks__/data';

const updateThumbMock = jest.fn();
const domainItemProps = {
   domain: dummyDomain,
   selected: false,
   isConsoleIntegrated: false,
   thumb: '',
   updateThumb: updateThumbMock,
};

describe('DomainItem Component', () => {
   it('renders without crashing', async () => {
      render(<DomainItem {...domainItemProps} />);
      expect(screen.getByText(dummyDomain.domain)).toBeInTheDocument();
   });
   it('renders keywords count', async () => {
      render(<DomainItem {...domainItemProps} />);
      expect(screen.getByText('Keywords:')).toBeInTheDocument();
      expect(screen.getByText(String(dummyDomain.keywordCount))).toBeInTheDocument();
   });
   it('renders avg position', async () => {
      render(<DomainItem {...domainItemProps} />);
      expect(screen.getByText('Avg Pos:')).toBeInTheDocument();
   });
   it('updates domain thumbnail on relevant button click', async () => {
      const { container } = render(<DomainItem {...domainItemProps} />);
      const reloadBtn = container.querySelector('button[title="Reload Website Screenshot"]') as HTMLElement;
      if (reloadBtn) { fireEvent.click(reloadBtn); }
      expect(updateThumbMock).toHaveBeenCalledWith(dummyDomain.domain);
   });
});
