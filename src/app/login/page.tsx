import LoginForm from '@/app/_components/loginForm';
import StudioAdminButton from '@/app/_components/studioAdminButton';
import { createClient } from '@/app/utils/supabase/server';

const Login: React.FC = async function () {
  const supabase = await createClient();
  const user = await supabase.auth.getUser();

  if (user.data.user)
    return (
      <div className='text-white flex flex-col gap-5 items-center justify-center mt-20 text-4xl'>
        <p>You are already logged in</p>
        <StudioAdminButton />
      </div>
    );

  return (
    <div>
      <section className='!bg-transparent min-h-screen'>
        <div className='flex flex-1 items-center justify-center px-6 py-8 lg:py-0'>
          <div className='w-full rounded-lg md:mt-20 sm:max-w-md xl:p-0 '>
            <div className='p-4 pt-0'>
              <LoginForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;
