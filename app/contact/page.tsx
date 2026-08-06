import ContactContent from '@/components/contact/contactContent';
import LayoutSwitcher from '@/app/LayoutSwitcher';
import React from 'react';

export default function ContactPage() {
  return (
    <LayoutSwitcher>
      <ContactContent />
    </LayoutSwitcher>
  );
}
