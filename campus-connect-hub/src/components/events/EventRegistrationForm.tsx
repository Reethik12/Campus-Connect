import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Event } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface EventRegistrationFormProps {
  event: Event;
  onSuccess: () => void;
  onCancel: () => void;
}

const EventRegistrationForm: React.FC<EventRegistrationFormProps> = ({ 
  event, 
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleChange = (fieldId: string, value: string) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Mock API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      toast({
        title: 'Registration successful!',
        description: 'You have been registered for this event.',
      });
      onSuccess();
    } catch (error) {
      toast({
        title: 'Registration failed',
        description: 'Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: Event['formFields'][0]) => {
    const commonProps = {
      id: field.id,
      required: field.required,
      value: formData[field.id] || '',
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => 
        handleChange(field.id, e.target.value),
      className: 'h-10',
    };

    switch (field.type) {
      case 'select':
        return (
          <Select 
            value={formData[field.id] || ''} 
            onValueChange={(v) => handleChange(field.id, v)}
          >
            <SelectTrigger>
              <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case 'textarea':
        return (
          <Textarea
            {...commonProps}
            placeholder={`Enter ${field.label.toLowerCase()}`}
            rows={3}
            className="resize-none"
          />
        );
      case 'email':
        return (
          <Input
            {...commonProps}
            type="email"
            placeholder="you@example.com"
          />
        );
      case 'phone':
        return (
          <Input
            {...commonProps}
            type="tel"
            placeholder="+1 (555) 000-0000"
          />
        );
      default:
        return (
          <Input
            {...commonProps}
            type="text"
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {event.formFields.map((field) => (
        <div key={field.id} className="space-y-2">
          <Label htmlFor={field.id}>
            {field.label}
            {field.required && <span className="text-destructive ml-1">*</span>}
          </Label>
          {renderField(field)}
        </div>
      ))}

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit
        </Button>
      </div>
    </form>
  );
};

export default EventRegistrationForm;
