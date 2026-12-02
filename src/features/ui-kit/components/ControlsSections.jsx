import { useState } from 'react';
import { ArrowRight, Download, Mail, Plus, Settings, Trash2 } from 'lucide-react';
import { FormField } from '@/components/forms/FormField';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { SearchInput } from '@/components/forms/SearchInput';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { IconButton } from '@/components/ui/IconButton';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/RadioGroup';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { Sample } from './Section';

const VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'accent', 'destructive', 'link'];

export function ButtonsSection() {
  return (
    <>
      <Sample label="Variants" className="flex flex-wrap items-center gap-3">
        {VARIANTS.map((variant) => (
          <Button key={variant} variant={variant}>
            {variant[0].toUpperCase() + variant.slice(1)}
          </Button>
        ))}
      </Sample>
      <Sample label="Sizes" className="flex flex-wrap items-center gap-3">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </Sample>
      <Sample label="With icons" className="flex flex-wrap items-center gap-3">
        <Button>
          <Plus /> Add route
        </Button>
        <Button variant="outline">
          <Download /> Export CSV
        </Button>
        <Button variant="secondary">
          <Mail /> Send email
        </Button>
        <Button variant="accent">
          Continue <ArrowRight />
        </Button>
        <Button variant="destructive">
          <Trash2 /> Delete
        </Button>
      </Sample>
      <Sample label="States" className="flex flex-wrap items-center gap-3">
        <Button loading>Saving</Button>
        <Button variant="outline" loading>
          Loading
        </Button>
        <Button disabled>Disabled</Button>
        <Button variant="outline" disabled>
          Disabled
        </Button>
      </Sample>
      <Sample
        label="Icon buttons (tooltip shows the label)"
        className="flex flex-wrap items-center gap-3"
      >
        <IconButton label="Settings" variant="outline">
          <Settings className="size-[18px]" />
        </IconButton>
        <IconButton label="Add">
          <Plus className="size-[18px]" />
        </IconButton>
        <IconButton label="Delete" variant="destructive">
          <Trash2 className="size-[18px]" />
        </IconButton>
      </Sample>
    </>
  );
}

export function FormsSection() {
  const [search, setSearch] = useState('');
  const [agree, setAgree] = useState(true);
  const [notify, setNotify] = useState(true);
  const [plan, setPlan] = useState('monthly');

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <FormField label="Full name" required hint="As it appears on the ID.">
          <Input placeholder="Enter a name" />
        </FormField>
        <FormField label="Email address" error="Enter a valid email address">
          <Input type="email" defaultValue="not-an-email" />
        </FormField>
        <FormField label="Password">
          <PasswordInput placeholder="Your password" />
        </FormField>
        <FormField label="Disabled field">
          <Input disabled defaultValue="Read only" />
        </FormField>
        <FormField label="Notes">
          <Textarea placeholder="Write a short note" />
        </FormField>
      </div>
      <div className="space-y-4">
        <FormField label="Search">
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            placeholder="Search routes"
          />
        </FormField>
        <FormField label="Route">
          <Select defaultValue="r1">
            <SelectTrigger>
              <SelectValue placeholder="Choose a route" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="r1">Route 1</SelectItem>
              <SelectItem value="r2">Route 2</SelectItem>
              <SelectItem value="r3">Route 3</SelectItem>
            </SelectContent>
          </Select>
        </FormField>
        <div className="flex items-center gap-2.5">
          <Checkbox id="kit-agree" checked={agree} onCheckedChange={setAgree} />
          <Label htmlFor="kit-agree">I accept the terms</Label>
        </div>
        <div className="flex items-center gap-3">
          <Switch id="kit-notify" checked={notify} onCheckedChange={setNotify} />
          <Label htmlFor="kit-notify">Email notifications</Label>
        </div>
        <RadioGroup value={plan} onValueChange={setPlan}>
          {[
            ['monthly', 'Monthly pass'],
            ['weekly', 'Weekly pass'],
          ].map(([value, label]) => (
            <div key={value} className="flex items-center gap-2.5">
              <RadioGroupItem id={`kit-plan-${value}`} value={value} />
              <Label htmlFor={`kit-plan-${value}`}>{label}</Label>
            </div>
          ))}
        </RadioGroup>
      </div>
    </div>
  );
}
