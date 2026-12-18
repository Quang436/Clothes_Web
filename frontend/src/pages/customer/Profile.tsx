import AddressBook from "@/components/features/account/AddressBook";
import PasswordForm from "@/components/features/account/PasswordForm";
import ProfileForm from "@/components/features/account/ProfileForm";
import { useAuth } from "@/core/hooks/useAuth";

export default function Profile() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <section key={user._id} className="tw-mx-auto tw-max-w-5xl">
      <h1 className="store-heading tw-text-center">Hồ sơ cá nhân</h1>
      <p className="tw-mb-9 tw-mt-3 tw-break-words tw-text-center tw-text-sm tw-text-muted-foreground md:tw-mb-14">
        {user.email}
      </p>
      <div className="tw-grid tw-gap-10 md:tw-grid-cols-2 md:tw-gap-0">
        <div className="md:tw-pr-10 lg:tw-pr-16">
          <ProfileForm user={user} />
        </div>
        <div className="tw-border-t tw-pt-9 md:tw-border-l md:tw-border-t-0 md:tw-pl-10 md:tw-pt-0 lg:tw-pl-16">
          <PasswordForm email={user.email} />
        </div>
      </div>
      <AddressBook/>
    </section>
  );
}

