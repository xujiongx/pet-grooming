-- Create bookings table for pet grooming appointments
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_name TEXT NOT NULL,
  pet_type TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  service TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_time TEXT NOT NULL,
  special_requests TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Create policies for bookings table
-- Allow anyone to insert bookings (for public booking form)
CREATE POLICY "Allow public booking creation" ON public.bookings
  FOR INSERT WITH CHECK (true);

-- Allow anyone to read bookings (for admin dashboard)
-- In a real app, you'd want to restrict this to admin users only
CREATE POLICY "Allow reading all bookings" ON public.bookings
  FOR SELECT USING (true);

-- Allow anyone to update bookings (for status changes)
-- In a real app, you'd want to restrict this to admin users only
CREATE POLICY "Allow updating all bookings" ON public.bookings
  FOR UPDATE USING (true);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
