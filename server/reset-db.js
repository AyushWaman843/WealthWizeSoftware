import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Missing Supabase URL or Service Role Key');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function resetDb() {
  console.log('Starting DB reset explicitly...');
  
  try {
    // Delete in reverse order of dependencies to avoid foreign key constraints
    
    console.log('Deleting plan drafts...');
    await supabase.from('plan_drafts').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    
    console.log('Deleting plan versions...');
    await supabase.from('plan_versions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    
    console.log('Deleting financial plans...');
    await supabase.from('financial_plans').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    
    console.log('Deleting profiles...');
    await supabase.from('profiles').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    // Now try deleting auth users again
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) {
      throw listError;
    }

    console.log(`Found ${users.length} users to delete.`);

    for (const user of users) {
      const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id);
      if (deleteError) {
        console.error(`Error deleting user ${user.id}:`, deleteError);
      } else {
        console.log(`Deleted user ${user.email}`);
      }
    }
    
    console.log('Database has been completely reset!');
  } catch (error) {
    console.error('Error resetting database:', error);
  }
}

resetDb();
