import '../public/styles.css';
export const metadata = {
  title: 'PlanKaro | Weekend plans, out loud',
  description: 'Plan a group trip from Delhi or Chennai in Hindi, Indian English, Hinglish or Tamil.'
};

export default function RootLayout({children}) {
  return <html lang="en-IN"><body>{children}</body></html>;
}
