import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { Phone, Mail, MapPin, Send } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import SEOHead from '../components/seo/SEOHead';
import Button from '../components/ui/Button';
import { Reveal } from '../components/ui/Cms';
import { supabase, ORG_ID } from '../lib/supabase';
import { useSite } from '../lib/SiteProvider';
import { telHref } from '../lib/utils';

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

/** Message prefilled from ?product= (products page) or ?service=. */
const prefill = (params: URLSearchParams) => {
  const product = params.get('product')?.trim().slice(0, 200);
  const service = params.get('service')?.trim().slice(0, 200);
  if (product) return `Hi, I'm interested in "${product}". Please share more details.`;
  if (service) return `Hi, I'd like to discuss your "${service}" service.`;
  return '';
};

const ContactPage = () => {
  const { settings, section } = useSite();
  const [searchParams] = useSearchParams();
  const intro = section('contact', 'intro');
  const form = section('contact', 'form');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { 
    register, 
    handleSubmit, 
    reset,
    formState: { errors } 
  } = useForm<ContactFormData>({ defaultValues: { message: prefill(searchParams) } });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      // No .select() afterwards: visitors may add messages but not read them.
      const { error } = await supabase.from('org_contacts').insert({
        org_id: ORG_ID,
        name: data.name,
        email: data.email,
        message: data.message,
        status: 'unread',
      });

      if (error) throw error;
      
      setFormSubmitted(true);
      reset({ name: '', email: '', message: '' });
    } catch (err) {
      console.error('Error submitting form:', err);
      setError('There was an error submitting your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <SEOHead page="contact" />

      <PageHeader page="contact" />
      
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row md:gap-12">
              {/* Contact Info */}
              <Reveal className="md:w-1/3 mb-12 md:mb-0">
                {intro?.heading && <h1 className="text-2xl font-bold mb-6">{intro.heading}</h1>}
                {intro?.subheading && <p className="text-gray-600 dark:text-gray-300 mb-8">{intro.subheading}</p>}
                
                <div className="space-y-6">
                  {settings.address && (
                    <div className="flex items-start">
                      <div className="bg-blue-100 dark:bg-brand-protoss/10 dark:ring-1 dark:ring-brand-protoss/20 p-3 rounded-full mr-4 transition-transform duration-300 hover:scale-110">
                        <MapPin className="h-6 w-6 text-blue-600 dark:text-brand-protoss" />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold">Our Location</h2>
                        <address className="text-gray-600 dark:text-gray-300 not-italic">{settings.address}</address>
                      </div>
                    </div>
                  )}
                  
                  {settings.email && (
                    <div className="flex items-start">
                      <div className="bg-blue-100 dark:bg-brand-protoss/10 dark:ring-1 dark:ring-brand-protoss/20 p-3 rounded-full mr-4 transition-transform duration-300 hover:scale-110">
                        <Mail className="h-6 w-6 text-blue-600 dark:text-brand-protoss" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-lg font-semibold">Email Us</h2>
                        <a 
                          href={`mailto:${settings.email}`}
                          className="text-blue-600 dark:text-brand-protoss hover:text-blue-800 dark:hover:text-blue-300 break-all"
                          aria-label={`Send email to ${settings.email}`}
                        >
                          {settings.email}
                        </a>
                      </div>
                    </div>
                  )}
                  
                  {settings.phone && (
                    <div className="flex items-start">
                      <div className="bg-blue-100 dark:bg-brand-protoss/10 dark:ring-1 dark:ring-brand-protoss/20 p-3 rounded-full mr-4 transition-transform duration-300 hover:scale-110">
                        <Phone className="h-6 w-6 text-blue-600 dark:text-brand-protoss" />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold">Call Us</h2>
                        <a 
                          href={telHref(settings.phone)}
                          className="text-blue-600 dark:text-brand-protoss hover:text-blue-800 dark:hover:text-blue-300"
                          aria-label={`Call ${settings.phone}`}
                        >
                          {settings.phone}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </Reveal>
              
              {/* Contact Form */}
              <Reveal delay={0.1} className="md:w-2/3 bg-white glass rounded-xl shadow-md p-8">
                {form?.heading && <h2 className="text-2xl font-bold mb-6">{form.heading}</h2>}
                {form?.subheading && <p className="text-gray-600 dark:text-gray-300 mb-6 -mt-3">{form.subheading}</p>}
                
                {formSubmitted ? (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 p-4 rounded-lg mb-6">
                    <h3 className="text-lg font-semibold mb-2">Thank you for your message!</h3>
                    <p>We've received your inquiry and will get back to you as soon as possible.</p>
                    <button 
                      onClick={() => setFormSubmitted(false)}
                      className="mt-4 text-green-700 dark:text-green-300 underline hover:text-green-900 dark:hover:text-green-200"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)}>
                    {error && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 p-4 rounded-lg mb-6" role="alert">
                        {error}
                      </div>
                    )}
                    
                    <div className="mb-6">
                      <label htmlFor="name" className="block text-gray-700 dark:text-gray-200 font-medium mb-2">Your Name</label>
                      <input
                        type="text"
                        id="name"
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-night-950/60 dark:text-gray-100 dark:placeholder-brand-slate dark:focus:ring-brand-protoss/60 dark:focus:border-brand-protoss dark:focus:shadow-glow-sm transition ${errors.name ? 'border-red-500' : 'border-gray-300 dark:border-white/15'}`}
                        placeholder="John Doe"
                        aria-describedby={errors.name ? 'name-error' : undefined}
                        {...register('name', { required: 'Name is required' })}
                      />
                      {errors.name && (
                        <p id="name-error" className="mt-1 text-red-500 dark:text-red-400 text-sm" role="alert">{errors.name.message}</p>
                      )}
                    </div>
                    
                    <div className="mb-6">
                      <label htmlFor="email" className="block text-gray-700 dark:text-gray-200 font-medium mb-2">Your Email</label>
                      <input
                        type="email"
                        id="email"
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-night-950/60 dark:text-gray-100 dark:placeholder-brand-slate dark:focus:ring-brand-protoss/60 dark:focus:border-brand-protoss dark:focus:shadow-glow-sm transition ${errors.email ? 'border-red-500' : 'border-gray-300 dark:border-white/15'}`}
                        placeholder="john@example.com"
                        aria-describedby={errors.email ? 'email-error' : undefined}
                        {...register('email', { 
                          required: 'Email is required',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Invalid email address'
                          }
                        })}
                      />
                      {errors.email && (
                        <p id="email-error" className="mt-1 text-red-500 dark:text-red-400 text-sm" role="alert">{errors.email.message}</p>
                      )}
                    </div>
                    
                    <div className="mb-6">
                      <label htmlFor="message" className="block text-gray-700 dark:text-gray-200 font-medium mb-2">Your Message</label>
                      <textarea
                        id="message"
                        rows={5}
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-night-950/60 dark:text-gray-100 dark:placeholder-brand-slate dark:focus:ring-brand-protoss/60 dark:focus:border-brand-protoss dark:focus:shadow-glow-sm transition ${errors.message ? 'border-red-500' : 'border-gray-300 dark:border-white/15'}`}
                        placeholder="Tell us how we can help you..."
                        aria-describedby={errors.message ? 'message-error' : undefined}
                        {...register('message', { 
                          required: 'Message is required',
                          minLength: {
                            value: 10,
                            message: 'Message must be at least 10 characters'
                          }
                        })}
                      ></textarea>
                      {errors.message && (
                        <p id="message-error" className="mt-1 text-red-500 dark:text-red-400 text-sm" role="alert">{errors.message.message}</p>
                      )}
                    </div>
                    
                    <Button 
                      type="submit" 
                      fullWidth 
                      size="lg"
                      isLoading={isSubmitting}
                      icon={<Send size={18} />}
                    >
                      Send Message
                    </Button>
                  </form>
                )}
              </Reveal>
            </div>
          </div>
        </div>
      </section>
      
      {/* Map Section */}
      {settings.map_embed_url && /^https:\/\//i.test(settings.map_embed_url) && (
        <section className="pb-16 md:pb-24">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="rounded-xl overflow-hidden shadow-md dark:ring-1 dark:ring-white/10 dark:shadow-glow">
                <iframe 
                  src={settings.map_embed_url}
                  width="100%" 
                  height="450" 
                  style={{ border: 0 }} 
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`${settings.company_name} office location${settings.address ? ` - ${settings.address}` : ''}`}
                ></iframe>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default ContactPage;