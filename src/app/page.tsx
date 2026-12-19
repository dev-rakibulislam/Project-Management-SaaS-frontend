import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleCheck,
  CreditCard,
  FolderKanban,
  Layers3,
  MessageSquareText,
  Paperclip,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import siteDetails from "@/config/publicSiteData";

export const metadata: Metadata = {
  title: `${siteDetails.name} | Plan work, keep it moving`,
  description:
    "Organize teams, projects, sprints, and tasks in one workspace. Keep task discussions and files connected to the work.",
};

const capabilities = [
  {
    icon: Users,
    title: "Organization and teams",
    description:
      "Bring people together in an organization, manage members, and assign project teams.",
    index: "01",
  },
  {
    icon: FolderKanban,
    title: "Projects with a clear shape",
    description:
      "Give each project its own details and team, then keep its sprints and tasks close by.",
    index: "02",
  },
  {
    icon: CircleCheck,
    title: "Tasks people can act on",
    description:
      "Create tasks, set priority and status, assign a teammate, and keep due dates visible.",
    index: "03",
  },
  {
    icon: MessageSquareText,
    title: "Context stays with the task",
    description:
      "Discuss work in task comments and upload files directly to the task they belong to.",
    index: "04",
  },
];

const workflow = [
  { label: "Organization", icon: Users },
  { label: "Projects", icon: FolderKanban },
  { label: "Sprints", icon: Layers3 },
  { label: "Tasks", icon: CircleCheck },
];

function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Layers3 className="size-[18px]" aria-hidden="true" />
      </span>
      <span className="text-[15px] font-semibold tracking-tight">
        {siteDetails.name}
      </span>
    </Link>
  );
}

function WorkflowPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <div className="absolute -inset-5 rounded-[2rem] bg-primary/10 blur-3xl" />
      <div className="relative overflow-hidden rounded-2xl border bg-card shadow-[0_28px_90px_-38px_rgba(35,20,48,0.42)]">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Layers3 className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">A connected workspace</p>
              <p className="text-xs text-foreground/70">
                From planning to delivery
              </p>
            </div>
          </div>
          <span className="rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-foreground/70">
            Workflow
          </span>
        </div>

        <div className="p-5 sm:p-7">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {workflow.map(({ label, icon: Icon }, index) => (
              <div key={label} className="relative">
                <div className="flex min-h-28 flex-col justify-between rounded-xl border bg-background p-3 sm:p-4">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-medium sm:text-sm">
                    {label}
                  </span>
                </div>
                {index < workflow.length - 1 ? (
                  <ArrowRight
                    aria-hidden="true"
                    className="absolute -right-[13px] top-1/2 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-card p-0.5 text-primary sm:block"
                  />
                ) : null}
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl border bg-muted/35 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-foreground/70">
                  Keep the details together
                </p>
                <p className="mt-1 text-sm font-semibold">
                  A task has its context
                </p>
              </div>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-4" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: "Assignee", icon: Users },
                { label: "Discussion", icon: MessageSquareText },
                { label: "Files", icon: Paperclip },
                { label: "Billing", icon: CreditCard },
              ].map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 rounded-lg border bg-card px-2.5 py-2 text-xs text-foreground/70"
                >
                  <Icon className="size-3.5 text-primary" aria-hidden="true" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-4 -left-4 hidden items-center gap-2 rounded-xl border bg-card px-3 py-2 text-xs font-medium shadow-lg sm:flex">
        <span className="size-2 rounded-full bg-emerald-500" />
        Connected work, one place
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-background">
      <header className="relative z-10 border-b bg-background/90 backdrop-blur">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10"
        >
          <Brand />
          <div className="flex items-center gap-2 sm:gap-3">
            <Button variant="ghost" render={<Link href="/login" />}>
              Sign in
            </Button>
            <Button render={<Link href="/register" />}>
              <span className="hidden sm:inline">Create workspace</span>
              <span className="sm:hidden">Get started</span>
              <ArrowUpRight aria-hidden="true" />
            </Button>
          </div>
        </nav>
      </header>

      <section className="relative isolate">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(ellipse_at_top,_color-mix(in_oklch,var(--primary)_11%,transparent),_transparent_66%)]" />
        <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-20 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10 lg:px-10 lg:pb-28 lg:pt-24">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border bg-card/80 px-3 py-1.5 text-xs font-medium text-foreground/70 shadow-sm">
              <span className="size-1.5 rounded-full bg-primary" />A calmer way
              to move projects forward
            </div>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-[3.65rem]">
              Plan together.
              <br />
              <span className="text-primary">Make progress visible.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-foreground/70 sm:text-lg sm:leading-8">
              Keep your organization, teams, projects, sprints, and tasks
              connected. Give people a clear place to plan work, share context,
              and follow it through.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="lg" render={<Link href="/register" />}>
                Create your workspace
                <ArrowRight aria-hidden="true" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                render={<Link href="/login" />}
              >
                Sign in to your workspace
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-foreground/70">
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-primary" aria-hidden="true" />
                Organization-based workspaces
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-primary" aria-hidden="true" />
                Real project and task workflows
              </span>
            </div>
          </div>

          <WorkflowPreview />
        </div>
      </section>

      <section className="border-y bg-muted/30">
        <div className="mx-auto grid w-full max-w-7xl gap-5 px-5 py-7 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-10">
          {[
            "Organize people and teams",
            "Plan projects and sprints",
            "Assign and track tasks",
            "Keep discussion and files close",
          ].map((item, index) => (
            <div key={item} className="flex items-center gap-3">
              <span className="text-xs font-semibold tabular-nums text-primary">
                0{index + 1}
              </span>
              <span className="text-sm font-medium">{item}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <div className="max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Built around the way work is organized
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
              From the big picture to the next task.
            </h2>
            <p className="mt-4 text-sm leading-6 text-foreground/70 sm:text-base sm:leading-7">
              Move through a straightforward structure: your organization holds
              the team, projects give work a home, and sprints and tasks help
              everyone focus on what comes next.
            </p>
            <Link
              href="/register"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              Set up your workspace{" "}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {capabilities.map(({ icon: Icon, title, description, index }) => (
              <article
                key={title}
                className="group rounded-2xl border bg-card p-5 transition-colors hover:bg-muted/30 sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs text-foreground/50">
                    {index}
                  </span>
                </div>
                <h3 className="mt-5 font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-foreground/70">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24 lg:px-10">
        <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-8 overflow-hidden rounded-3xl bg-foreground px-6 py-9 text-background sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:px-14">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-background/60">
              Your next project starts here
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
              Bring the work into focus.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-background/70 sm:text-base">
              Create an account, choose your organization, and start shaping
              your workspace.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="bg-background text-foreground hover:bg-background/90"
              render={<Link href="/register" />}
            >
              Get started <ArrowRight aria-hidden="true" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-background/25 bg-transparent text-background hover:bg-background/10 hover:text-background"
              render={<Link href="/login" />}
            >
              Sign in
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-6 text-sm text-foreground/70 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <Brand />
          <p>Work moves better when everyone can see what comes next.</p>
          <Link
            href="/login"
            className="inline-flex items-center gap-1 font-medium text-foreground hover:text-primary"
          >
            Open workspace{" "}
            <ArrowDownRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </footer>
    </main>
  );
}
