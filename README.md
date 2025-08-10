# OpenNext Recursive Build Issue Reproduction

This repository demonstrates a recursive build bug that occurs in OpenNext when a project uses Prisma. The bug causes the `.open-next` output directory to grow exponentially on subsequent builds if not manually cleaned.

## The Bug

When `open-next build` is run, it orchestrates the standard `next build` process, which traces all necessary file dependencies for server-side code into `.nft.json` files.

The bug is triggered because the `next build` command runs _before_ the `.open-next` directory from the previous build is cleaned up. As a result, the Next.js file tracer scans the existing `.open-next` directory and incorrectly includes its contents (like the `schema.prisma` file needed by the Prisma Client at runtime) as dependencies for the new build.

When OpenNext proceeds to copy the traced files into the new (and now clean) `.open-next` directory, it creates a nested copy of the previous build's output, leading to a recursive structure.

## How to Reproduce the Bug

Follow these steps to see the issue in action.

### Steps

1.  **Install Dependencies**

    ```bash
    pnpm install
    ```

2.  **Generate Prisma Client**
    The Prisma schema (`prisma/schema.prisma`) is configured to output the generated client to the `app/generated/prisma` directory.

    ```bash
    npx prisma generate
    ```

3.  **Run the First Build**
    Execute the OpenNext build command. This will create the initial `.open-next` directory with the correct structure and size.

    ```bash
    # Make sure to replace the path with the location of your open-next CLI
    node /path/to/your/open-next/dist/index.js build
    ```

    After this step, inspect the `.open-next` directory. You will see a `server-functions` folder containing your bundled application code, including a copy of the `prisma/schema.prisma` file.

4.  **Run the Second Build**
    Now, run the exact same build command again **without deleting the `.open-next` or `.next` directories**.

    ```bash
    # Make sure to replace the path with the location of your open-next CLI
    node /path/to/your/open-next/dist/index.js build
    ```

### Expected Behavior

The `.open-next` directory should be cleaned and rebuilt to roughly the same size and structure as the first build.

### Actual Behavior (The Bug)

After the second build, inspect the `.open-next` directory again. You will find that it now contains a nested copy of its own structure. The file path to your Prisma schema will look something like this:

`./.open-next/server-functions/default/.open-next/server-functions/default/prisma/schema.prisma`

Each subsequent build will add another level of recursion, causing the build output to become excessively large.
