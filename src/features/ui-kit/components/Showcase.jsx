import { BrandSection } from './BrandSection';
import { BadgesSection, CardsSection, StatesSection, TabsAlertsSection } from './DisplaySections';
import { ButtonsSection, FormsSection } from './ControlsSections';
import { OverlaysSection } from './OverlaysSection';
import { Section } from './Section';
import { TableSection } from './TableSection';

export const SECTIONS = [
  { id: 'brand', title: 'Brand', description: 'Logo, color tokens and type.', Body: BrandSection },
  {
    id: 'buttons',
    title: 'Buttons',
    description: 'Hover changes the background and border. Nothing lifts or pops.',
    Body: ButtonsSection,
  },
  {
    id: 'forms',
    title: 'Form controls',
    description: 'Inputs, selects, checkboxes, radios and switches.',
    Body: FormsSection,
  },
  {
    id: 'display',
    title: 'Badges and indicators',
    description: 'Badges, status, avatar, progress and skeleton.',
    Body: BadgesSection,
  },
  { id: 'cards', title: 'Cards', description: 'Flat cards and stat cards.', Body: CardsSection },
  {
    id: 'tabs',
    title: 'Tabs and alerts',
    description: 'Navigation inside a page and inline messages.',
    Body: TabsAlertsSection,
  },
  {
    id: 'table',
    title: 'Data table',
    description: 'Search, filter, sort and pagination on sample rows.',
    Body: TableSection,
  },
  {
    id: 'overlays',
    title: 'Overlays and feedback',
    description: 'Dialogs, menus, tooltips, toasts and headers.',
    Body: OverlaysSection,
  },
  {
    id: 'states',
    title: 'Empty, error and loading',
    description: 'Always show one of these instead of a blank area.',
    Body: StatesSection,
  },
];

/** Every section of the kit. `idPrefix` keeps anchors unique when the kit is shown twice. */
export function Showcase({ idPrefix = '' }) {
  return (
    <div className="space-y-8">
      {SECTIONS.map(({ id, title, description, Body }) => (
        <Section key={id} id={`${idPrefix}${id}`} title={title} description={description}>
          <Body />
        </Section>
      ))}
    </div>
  );
}
