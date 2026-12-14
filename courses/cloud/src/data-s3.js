/* ===== Session 1.3 Linux, CLI and scripting (one file) ===== */
(function () {
  function f(k, v, note, ex) { return { k: k, v: v, note: note, example: !!ex }; }
  function fd(raw, k, v, note) { return { parts: [{ name: "Failure", share: 100, fields: [f(k, v, note, true)] }], raw: raw }; }
  var AM = 41700000; /* 07:30:00 next morning */

  var M = window.COURSE.modules.s3 = {
    id: "s3",
    label: "Session 1.3",
    duration: "about 40 minutes plus a 30-minute lab",
    title: "Linux, CLI and scripting",
    subtitle: "The nightly export failed. Fix it from a shell, then make sure it cannot fail silently",
    scenario: "07:30, the morning after the IPL final. The dashboard shows no plays for last night. The 02:15 export job on vm-ingest-01 failed. You log in through Bastion (Session 1.2), read the logs, find a permissions problem, fix it, re-run the export to the lake with the az CLI and a managed identity, verify it with a small Python check, and commit the fix so it never needs a human again.",
    fits: "Session 3 of 6 in Part 1. It uses the Bastion path from 1.2 and the lake from 1.1. Shell basics (cd, ls, pipes, editors) are owned by the DevOps Explorer Session 1; here you get a two-line recap and the cloud-specific parts: logging into cloud VMs, logs, permissions for service accounts, cron, the az and aws CLIs with --query, and scripts that fail loudly. Session 1.4 explains the managed identity the script uses; Part 2 uses az CLI in every lab and Part 3 uses the aws CLI.",
    whyDefault: "Portals are fine for looking. Real cloud work is repeatable commands: every lab in Parts 2 and 3, every pipeline and every incident uses a shell, a CLI and small scripts. One broken nightly job shows all of them.",
    goal: [
      "Read Linux file permissions (rwx, owner, group, octal) and fix a service account's access with chown and chmod",
      "Find out why a scheduled job failed using logs, journalctl, df and cron",
      "Write a bash script that stops on the first error (set -euo pipefail) and a Python check that returns a proper exit code",
      "Use the az and aws CLIs non-interactively: login with an identity, --query to filter, -o tsv into variables"
    ],
    essential: [
      ["Recap", "Shell basics (pwd, ls -l, cd, cat, less, grep, pipes |, redirect > and 2>&1): see DevOps Explorer Session 1"],
      ["Essential", "Permissions: user, group, other; r=4 w=2 x=1; 750, 640, 600; sudo; service accounts"],
      ["Essential", "Logs: /var/log, tail -f, journalctl -u; disk: df -h, du -sh"],
      ["Essential", "cron syntax (minute hour day month weekday) and where its output goes"],
      ["Essential", "bash: variables, quoting, exit codes, set -euo pipefail; Python: argparse, sys.exit"],
      ["Essential", "az / aws CLI: login with an identity, --query (JMESPath), -o table / tsv / json"],
      ["Good to know", "systemd services and timers, logrotate, ssh keys (chmod 600), CRLF vs LF"],
      ["Optional now", "awk/sed one-liners, tmux, PowerShell, cloud-init"]
    ],
    recall: [
      { q: "Recall 1.2: how does the engineer reach the VM's shell when the VM has no public IP?",
        options: ["SSH directly to its private IP from home", "Through Azure Bastion after signing in to Azure", "Through the NAT gateway"], answer: 1,
        explain: "Bastion is the guarded admin door: you sign in to Azure, Bastion opens SSH to the private IP. NAT only handles outbound traffic." },
      { q: "Recall 1.1: who patches the operating system of vm-ingest-01?",
        options: ["Microsoft", "Your team, because a VM is IaaS", "Nobody"], answer: 1,
        explain: "A VM is IaaS, so the OS and everything on it are yours. That is exactly why cloud engineers need Linux." },
      { q: "Recall 1.2: the export copies files to the lake over a private endpoint. If DNS returned the public IP, what would you see?",
        options: ["A fast copy", "A refusal, because public network access is disabled", "Duplicated files"], answer: 1,
        explain: "With public access off, the public endpoint refuses the request. 'Not authorized' after a network change is often DNS." }
    ],
    preCheck: [
      { q: "What do the permissions drwxr-x--- on /data/export mean for a user who is neither the owner nor in the group?",
        options: ["Read only", "No access at all", "Full access"], answer: 1,
        explain: "The last three characters (---) are for 'other': no read, no write, no enter. So a service account outside the group cannot even list the folder." },
      { q: "In cron, what does '15 2 * * *' mean?",
        options: ["Every 15 minutes", "At 02:15 every day", "On the 15th of February"], answer: 1,
        explain: "Fields are minute, hour, day of month, month, day of week. 15 2 * * * = minute 15 of hour 2, every day." },
      { q: "A bash script's upload command fails, but the script still prints 'done' and exits 0. What is missing?",
        options: ["#!/bin/bash at the top", "set -e (and ideally set -uo pipefail)", "A sleep before the upload"], answer: 1,
        explain: "By default bash carries on after a failed command. set -e stops at the first error; -u catches unset variables; -o pipefail catches errors inside pipes." }
    ],
    analogy: {
      text: "The VM is a flat you rented unfurnished (IaaS). The shell is you walking around inside it with a torch. Logs are the building's visitor book and the CCTV. Permissions are the locks on each cupboard: the owner's key, the family's key, and what guests can open. A cron job is the maid who comes at 02:15 every night with her own key. If you changed the lock on the cupboard she needs, she leaves a note in the visitor book and goes home. A good script is a written checklist she follows that says 'if any step fails, stop and phone me', not 'skip it and say all done'.",
      breaksWhen: "A real maid would phone you. A script does exactly what is written and nothing else: without set -e and a check at the end, it reports success while the cupboard is still locked."
    },
    overview: {
      simple: "Cloud servers almost all run Linux, and you control them by typing commands in a shell. Most cloud tasks are also done with a command-line tool (az for Azure, aws for AWS) rather than clicking. A script is just those commands saved in a file so a scheduler like cron can run them every night. Good scripts stop on the first error and tell you; bad ones carry on and pretend all is well.",
      detailed: "Every file has an owner, a group and permission bits for owner, group and other (read 4, write 2, execute 1; for directories, execute means 'may enter'). Services run as dedicated accounts, so 'works when I run it' often means 'my user has access, the service account does not'. Logs live in /var/log or the systemd journal (journalctl -u name). cron runs commands on a schedule and mails or discards output unless you redirect it. In bash, every command returns an exit code (0 = success); set -euo pipefail makes the script stop on errors, unset variables and failed pipe stages. The cloud CLIs are just API clients: az login --identity or the instance role on AWS gives them credentials without passwords, --query filters the JSON response, and -o tsv makes values easy to put into variables.",
      interview: "I keep anything I do twice in a script in Git, never only in my shell history. Scripts start with set -euo pipefail, take parameters instead of hard-coded dates, log what they do, are idempotent so a re-run is safe, and end with a check that exits non-zero if the result is wrong, so the scheduler and alerting notice. On VMs they run as a dedicated service account with the least file and cloud permissions it needs, using a managed identity or instance role, never a stored key. When a job fails I go: logs, disk, permissions, recent changes, then re-run by hand as the service account."
    },
    tradeoffs: [
      "bash vs Python: bash is great for gluing CLI commands; switch to Python once you need data parsing, retries, tests or more than ~50 lines",
      "cron vs systemd timers vs an orchestrator (ADF, Airflow): simplest vs better logging and retries vs dependencies, history and alerting across many jobs",
      "Portal vs CLI vs IaC: fastest to explore vs repeatable one-off tasks vs the desired state of the whole platform (Session 1.5)",
      "Fixing a VM by hand vs fixing the image or provisioning script: quick vs the fix survives the next rebuild"
    ],
    facts: {
      problem: "Cloud VMs and cloud services need repeatable, scriptable control; humans clicking at 07:30 do not scale and do not leave a record.",
      useWhen: "Any task you will repeat, any scheduled job, every lab, and every incident investigation on a VM.",
      avoidWhen: "Do not build long data pipelines as bash scripts on one VM; move them to an orchestrator (Session 1.6, Part 2 Data Factory, Part 3 Glue) when they grow.",
      numbers: "E.G. chmod 600 for SSH keys · 640 for config files · 750 for service folders · exit code 0 = success, 1-255 = failure · cron has a 1-minute resolution · Azure Cloud Shell sessions time out after ~20 min idle.",
      tools: "bash, ssh, journalctl, systemctl, df/du, grep, tail, crontab, logrotate, python3, az CLI, aws CLI, jq, azcopy, Azure Cloud Shell, AWS CloudShell.",
      failsHow: "Wrong owner or mode on a folder, disk full from unrotated logs, CRLF line endings from Windows, scripts without set -e, hard-coded dates, secrets in scripts or shell history.",
      azure: "Azure Cloud Shell (Bash/PowerShell), az CLI, az login --identity (managed identity), az vm run-command, Bastion native client, azcopy.",
      aws: "AWS CloudShell, aws CLI v2, instance profile credentials via IMDS, SSM Run Command and Session Manager, aws s3 cp/sync."
    },
    layers: { people: ["eng"], net: ["bas"], compute: ["shell", "cron", "script", "py"], data: ["logs", "fs", "lake", "git"] },
    seqOrder: ["eng", "bas", "shell", "logs", "fs", "cron", "script", "py", "lake", "git"],
    zones: [
      { id: "vm", x: 292, y: 28, w: 440, h: 456, label: "VM-INGEST-01 · UBUNTU 24.04 · 10.20.1.4", cls: "region" },
      { id: "disk", x: 430, y: 52, w: 290, h: 130, label: "OS DISK / DATA DISK", cls: "az" },
      { id: "jobs", x: 310, y: 340, w: 410, h: 130, label: "SCHEDULED JOB · RUNS AS svc-export", cls: "az" }
    ],
    nodes: [
      { id: "eng", kind: "laptop", label: "Cloud engineer", short: "You", sub: "az CLI · ssh key", x: 76, y: 252 },
      { id: "bas", kind: "gateway", label: "Azure Bastion", short: "Bastion", sub: "Session 1.2", x: 200, y: 252 },
      { id: "shell", kind: "chip", label: "bash shell", short: "Shell", sub: "ananya@vm-ingest-01", x: 370, y: 252 },
      { id: "logs", kind: "tray", label: "Logs", short: "/var/log", sub: "export.log · journal", x: 500, y: 116 },
      { id: "fs", kind: "tray", label: "Export folder", short: "/data/export", sub: "owner? mode?", x: 650, y: 116 },
      { id: "cron", kind: "doc", label: "crontab", short: "cron", sub: "15 2 * * *", x: 380, y: 410 },
      { id: "script", kind: "doc", label: "run.sh", short: "run.sh", sub: "bash", x: 520, y: 410 },
      { id: "py", kind: "doc", label: "check.py", short: "check.py", sub: "python3", x: 660, y: 410 },
      { id: "lake", kind: "lake", label: "Data lake", short: "Lake", sub: "bronze/play_events", x: 810, y: 300 },
      { id: "git", kind: "rocket", label: "Git repo", short: "Git", sub: "infra/scripts", x: 810, y: 120 }
    ],
    links: [
      { from: "eng", to: "bas" }, { from: "bas", to: "shell" }, { from: "shell", to: "logs" }, { from: "shell", to: "fs" }, { from: "shell", to: "cron" },
      { from: "cron", to: "script" }, { from: "script", to: "py" }, { from: "script", to: "lake" }, { from: "shell", to: "git" }, { from: "script", to: "fs" }
    ],
    infoAt: [14, 508],
    load: { min: 1, max: 400, start: 55, unit: "M events/night" },
    loadModel: function (r, f) {
      var gbDay = r * 0.075, disk = 64, keepDays = 7;
      var fsUse = Math.min(1.2, (gbDay * keepDays + 6) / disk);
      var use = { fs: f.id === "disk" ? 1 : fsUse, logs: f.id === "disk" ? 1 : 0.05 + r / 4000, script: f.id === "crlf" ? null : Math.min(1, gbDay / 40) };
      var ok = f.id === "none" || f.id === "keyperm" ? fsUse < 1 : false;
      return { use: use, ok: ok,
        line1: r + " M EVENTS → ~" + gbDay.toFixed(1) + " GB EXPORT PER NIGHT",
        line2: f.id === "disk" ? "Disk 100%: every write fails with 'No space left on device'" :
          fsUse >= 1 ? "7 days of exports no longer fit on a 64 GB disk · delete after upload or grow the disk" :
          "E.G. 7 days kept locally = " + Math.round(fsUse * 100) + "% of a 64 GB data disk · upload time ~" + Math.max(1, Math.round(gbDay / 0.35 / 60)) + " min" };
    },
    steps: []
  };
  var S = M.steps;

  S.push({ n: 1, from: "eng", to: "bas", type: "req", at: AM, ms: 1500, info: "az network bastion ssh … --auth-type ssh-key",
    caption: "07:30. The dashboard is empty for last night. You sign in to Azure and open an SSH session through Bastion to vm-ingest-01, which ran the export.",
    why: "Go to where the failure happened. For a VM-based job, that is the VM's logs.",
    deep: "Your private key stays on your laptop (~/.ssh/id_ed25519, mode 600). The public key was put on the VM at creation. On AWS you would use aws ssm start-session (no key, no port 22) or EC2 Instance Connect.",
    say: "I log in through Bastion or Session Manager with key or identity-based auth; there is no password login on our VMs.",
    tip: "Log in where the job ran.",
    decode: { parts: [{ name: "Command", share: 100, fields: [
      f("--auth-type ssh-key", "key-based login", "Passwords are disabled on the VM.", true), f("--username", "ananya", "Your own account, not a shared one, so actions are traceable.", true), f("Key file mode", "600 (-rw-------)", "SSH refuses keys that others can read.", true)
    ] }], raw: "$ az network bastion ssh -n bas-events -g rg-events-prod \\\n    --target-resource-id $(az vm show -g rg-events-prod -n vm-ingest-01 --query id -o tsv) \\\n    --auth-type ssh-key --username ananya --ssh-key ~/.ssh/id_ed25519" } });

  S.push({ n: 2, from: "bas", to: "shell", type: "resp", ms: 300, info: "ananya@vm-ingest-01:~$",
    caption: "You are in a bash shell on the VM as your own user. The prompt shows user, host and current folder (~ is your home).",
    why: "Knowing who you are and where you are prevents half of all shell mistakes.",
    deep: "Two-line recap (full basics in DevOps Explorer Session 1): commands are 'program options arguments'; | sends one command's output into the next, > writes it to a file, 2>&1 adds errors to the same place. whoami, hostname and pwd answer who and where.",
    say: "First commands on any box: whoami, hostname, uptime, df -h. They tell me who I am, where, whether it rebooted and whether a disk is full.",
    tip: "Who and where am I?",
    decode: { parts: [{ name: "Orientation", share: 100, fields: [f("whoami", "ananya", "", true), f("hostname", "vm-ingest-01", "", true), f("uptime", "up 12 days", "No reboot last night.", true), f("df -h /data", "41% used", "Disk is fine, so not a full disk this time.", true)] }],
      raw: "ananya@vm-ingest-01:~$ whoami; hostname; uptime; df -h /data\nananya\nvm-ingest-01\n 07:31:02 up 12 days,  3:10,  1 user\nFilesystem  Size  Used Avail Use% Mounted on\n/dev/sdc1    64G   26G   38G  41% /data" } });

  S.push({ n: 3, from: "shell", to: "logs", type: "req", ms: 400, info: "tail -n 20 /var/log/export/export.log",
    caption: "You read the last 20 lines of the export job's log file.",
    why: "Logs are the first evidence. Read the last error, not the first line of the file.",
    deep: "Jobs started by cron write wherever you redirect them; services run by systemd write to the journal (journalctl -u export.service --since today). tail -f follows a log live; grep -i error filters it; less lets you scroll and search with /.",
    say: "I look at the log's last error and its timestamp, then check what changed just before it.",
    tip: "Read the log.",
    decode: { parts: [{ name: "Commands", share: 100, fields: [f("tail -n 20 file", "last 20 lines", ""), f("grep -i error file", "only error lines", ""), f("journalctl -u NAME --since today", "systemd service logs", "")] }],
      raw: "$ tail -n 20 /var/log/export/export.log\n2026-11-20 02:15:01 export start date=2026-11-19\n2026-11-20 02:15:01 writing /data/export/2026-11-19/part-0000.parquet" } });

  S.push({ n: 4, from: "logs", to: "shell", type: "fail", ms: 100, info: "Permission denied: /data/export/2026-11-19",
    caption: "The answer: at 02:15:01 the job could not create its output folder. 'Permission denied'.",
    why: "The job ran on time; it simply was not allowed to write. Permission errors are the most common cause of 'it works when I run it'.",
    deep: "The job runs as svc-export, a service account with no login shell. When you test as yourself (with sudo habits), it works, which hides the problem.",
    say: "'Permission denied' tells me to compare the job's user with the owner and mode of the path it touched.",
    tip: "The job was not allowed to write.",
    decode: { parts: [{ name: "Error", share: 100, fields: [f("Time", "02:15:01", "One second after start.", true), f("Error", "mkdir: Permission denied", "", true), f("Runs as", "svc-export", "From the crontab, step 6.", true)] }],
      raw: "2026-11-20 02:15:01 ERROR mkdir: cannot create directory '/data/export/2026-11-19': Permission denied\n2026-11-20 02:15:01 export finished" } });

  S.push({ n: 5, from: "shell", to: "fs", type: "req", ms: 200, info: "ls -ld /data/export → drwxr-x--- root root",
    caption: "You check the folder. It is owned by root, group root, mode 750. Yesterday's OS patch script recreated it as root.",
    why: "Owner, group and mode explain the error exactly.",
    deep: "The 10 characters: d (directory), then rwx for owner, r-x for group, --- for other. Octal: owner 7 (4+2+1), group 5 (4+1), other 0. For a directory, x means 'may enter' and w means 'may create files inside'.",
    say: "I read permissions as owner, group, other, and remember that on directories x means enter and w means create or delete inside.",
    tip: "Who owns it, and who may write?",
    predict: { question: "drwxr-x--- root root /data/export. Can svc-export (not in group root) create a folder inside?",
      options: ["Yes, everyone can create folders", "No, 'other' has no permissions at all", "Only during cron jobs"], answer: 1,
      explain: "svc-export is neither the owner (root) nor in the group (root), so the 'other' bits apply: ---. No write, not even enter. Hence 'Permission denied'." },
    decode: { parts: [{ name: "drwxr-x---", share: 100, fields: [
      f("d", "directory", ""), f("rwx (owner root)", "7 = read, write, enter", ""), f("r-x (group root)", "5 = read, enter", ""), f("--- (other)", "0 = nothing", "This is what svc-export gets.", true)
    ] }], raw: "$ ls -ld /data/export\ndrwxr-x--- 3 root root 4096 Nov 19 03:02 /data/export\n$ id svc-export\nuid=998(svc-export) gid=998(svc-export) groups=998(svc-export)" } });

  S.push({ n: 6, from: "shell", to: "cron", type: "req", ms: 200, info: "sudo crontab -l -u svc-export",
    caption: "You confirm how the job is scheduled and as which user: svc-export's crontab runs /opt/export/run.sh at 02:15 every day and appends output to the log.",
    why: "The schedule tells you when, the owner of the crontab tells you who, and the redirect tells you where the evidence goes.",
    deep: "Five time fields: minute, hour, day of month, month, day of week. '15 2 * * *' is 02:15 daily. cron uses the VM's time zone (check timedatectl; cloud VMs default to UTC, this one is set to Asia/Kolkata). '>> file 2>&1' appends both normal output and errors to the log; without it, output is lost.",
    say: "I always redirect cron output to a log and keep the VM in UTC or document its time zone, because '02:15' in the wrong zone has caused many missing reports.",
    tip: "When, as whom, logging where.",
    decode: { parts: [{ name: "Crontab line", share: 100, fields: [f("15 2 * * *", "02:15 every day", "minute hour dom month dow", true), f("Command", "/opt/export/run.sh", "", true), f(">> … 2>&1", "append stdout and stderr to the log", "", true)] }],
      raw: "$ sudo crontab -l -u svc-export\n# m  h  dom mon dow  command\n15   2  *   *   *    /opt/export/run.sh \"$(date -d yesterday +\\%F)\" >> /var/log/export/export.log 2>&1" } });

  S.push({ n: 7, from: "shell", to: "script", type: "req", ms: 400, info: "less /opt/export/run.sh",
    caption: "You read the script. It starts with set -euo pipefail, takes the date as an argument, and uploads with the az CLI signed in as the VM's managed identity.",
    why: "Because the script stopped at the first error, it did not upload a half-empty folder and call it done. That is set -e doing its job.",
    deep: "set -e: exit on any failing command. set -u: error on unset variables (catches typos like $DTAE). set -o pipefail: a pipe fails if any stage fails. Quoting \"$DATE\" stops spaces breaking arguments. az login --identity uses the VM's managed identity (Session 1.4), so there is no secret in the file.",
    say: "Every script I write starts with set -euo pipefail, takes inputs as arguments, quotes variables and uses an identity instead of a stored key.",
    tip: "A script that fails loudly.",
    decode: { parts: [{ name: "Key lines", share: 100, fields: [
      f("set -euo pipefail", "stop on errors", "The most important line in any bash script."), f("DATE=\"${1:?usage: run.sh YYYY-MM-DD}\"", "required argument", "Fails with a message if missing."), f("az login --identity", "no password, no key", "Managed identity, Session 1.4."), f("--auth-mode login", "upload as that identity", "")
    ] }], raw: "#!/usr/bin/env bash\nset -euo pipefail\nDATE=\"${1:?usage: run.sh YYYY-MM-DD}\"\nOUT=\"/data/export/$DATE\"\nmkdir -p \"$OUT\"\n/opt/export/dump_events --date \"$DATE\" --out \"$OUT\"\naz login --identity --output none\naz storage blob upload-batch --account-name stevents --auth-mode login \\\n  -d \"bronze/play_events/date=$DATE\" -s \"$OUT\" --overwrite --output none\npython3 /opt/export/check.py --date \"$DATE\" --dir \"$OUT\"\nrm -rf \"$OUT\"\necho \"$(date -Is) export ok date=$DATE\"" } });

  S.push({ n: 8, from: "shell", to: "fs", type: "hit", ms: 600, info: "sudo chown svc-export:svc-export /data/export && sudo chmod 750 /data/export",
    caption: "You give the folder back to svc-export and keep it closed to everyone else.",
    why: "Least privilege on the file system: the job's account owns its folder; other users cannot read exported viewer data.",
    deep: "chown user:group path changes owner and group (-R for everything inside). chmod 750 = owner rwx, group r-x, other nothing. Never 'fix' this with chmod 777: that lets every account on the box read and change viewer data.",
    say: "I fix ownership rather than opening permissions; chmod 777 is never the answer.",
    tip: "Give it back to the right owner.",
    decode: { parts: [{ name: "Fix", share: 100, fields: [f("chown", "svc-export:svc-export", "", true), f("chmod", "750", "rwxr-x---", true), f("Not this", "chmod 777", "Everyone could read and change viewer data.")] }],
      raw: "$ sudo chown svc-export:svc-export /data/export\n$ sudo chmod 750 /data/export\n$ ls -ld /data/export\ndrwxr-x--- 3 svc-export svc-export 4096 Nov 19 03:02 /data/export" } });

  S.push({ n: 9, from: "shell", to: "script", type: "hit", ms: 2000, info: "sudo -u svc-export /opt/export/run.sh 2026-11-19",
    caption: "You re-run the job by hand, as the service account, for last night's date.",
    why: "Running as the real job user proves the fix. Running as yourself might pass for the wrong reason.",
    deep: "sudo -u USER runs one command as another user. The date is an argument, so a re-run for any missed day is one command. The script is idempotent: --overwrite and a fixed path mean running it twice gives the same result, not duplicates.",
    say: "My jobs take the date as a parameter and are idempotent, so backfilling a missed night is one safe command.",
    tip: "Re-run as the real user.",
    decode: { parts: [{ name: "Re-run", share: 100, fields: [f("As", "svc-export", "", true), f("Date", "2026-11-19", "Argument, not hard-coded.", true), f("Idempotent", "yes", "Same output path, overwrite on.", true)] }],
      raw: "$ sudo -u svc-export /opt/export/run.sh 2026-11-19\nexported 41,206,118 events → 24 files, 3.1 GB" } });

  S.push({ n: 10, from: "script", to: "lake", type: "write", ms: 9000, info: "az storage blob upload-batch --auth-mode login · 24 files",
    caption: "The script signs in with the managed identity and uploads 24 Parquet files to bronze/play_events/date=2026-11-19.",
    why: "The CLI is just an API client. Same command in a script, a pipeline or your laptop; only the identity changes.",
    deep: "Useful CLI habits: -o table for reading, -o tsv to capture one value in a variable, --query with JMESPath to pick fields, --only-show-errors in scripts. The AWS twin is 'aws s3 sync /data/export/2026-11-19 s3://bucket/bronze/…' using the instance role.",
    say: "In scripts I use --query and -o tsv so output is predictable, and identities instead of keys so nothing secret is in the script.",
    tip: "Upload with an identity, not a key.",
    decode: { parts: [{ name: "CLI patterns", share: 100, fields: [
      f("--query", "\"[].{name:name}\"", "JMESPath filter on the JSON reply."), f("-o tsv", "plain values", "For VAR=$(az …)."), f("AWS twin", "aws s3 sync … --query / --output text", "Same ideas, different names.")
    ] }], raw: "$ az storage blob list --account-name stevents --auth-mode login -c bronze \\\n    --prefix play_events/date=2026-11-19/ --query \"length(@)\" -o tsv\n24" } });

  S.push({ n: 11, from: "script", to: "py", type: "req", ms: 3000, info: "python3 check.py --date 2026-11-19 → exit 0",
    caption: "The last step runs a small Python check: 24 files present, row count within 20% of the same weekday last week. It exits 0, so the script prints 'export ok'.",
    why: "Exit codes are how scripts, cron, pipelines and alerting know whether something worked. A check that only prints a warning is invisible.",
    deep: "Python reads the folder with pathlib, counts rows from Parquet metadata (pyarrow), compares with a threshold and calls sys.exit(1) on failure. set -e in run.sh then stops the script before rm -rf, keeping the files for investigation.",
    say: "My checks return a non-zero exit code on failure so the scheduler marks the run failed and alerting fires.",
    tip: "Exit code 0 means pass.",
    predict: { question: "check.py finds only 9 of 24 files and calls sys.exit(1). What happens next in run.sh (with set -e)?",
      options: ["It prints 'export ok' anyway", "The script stops, skips rm -rf, and exits non-zero", "It retries forever"], answer: 1,
      explain: "With set -e, the non-zero exit from python3 stops the script immediately. The files stay on disk for debugging and the job is recorded as failed." },
    decode: { parts: [{ name: "check.py", share: 100, fields: [f("Files", "24 / 24", "", true), f("Rows", "41.2 M vs 38.9 M last Thursday", "+6%, within 20%.", true), f("Exit", "0", "", true)] }],
      raw: "import sys, argparse, pathlib, pyarrow.parquet as pq\np = argparse.ArgumentParser(); p.add_argument('--date'); p.add_argument('--dir'); a = p.parse_args()\nfiles = sorted(pathlib.Path(a.dir).glob('*.parquet'))\nrows = sum(pq.ParquetFile(f).metadata.num_rows for f in files)\nif len(files) != 24 or rows < 1_000_000:\n    print(f'FAIL files={len(files)} rows={rows}'); sys.exit(1)\nprint(f'OK files={len(files)} rows={rows}')" } });

  S.push({ n: 12, from: "shell", to: "git", type: "write", ms: 1200, info: "git commit: patch script keeps owner of /data/export",
    caption: "The real cause was the 03:00 patch script recreating /data/export as root. You fix that script, add an alert on 'export ok' missing by 03:00, and commit both.",
    why: "A fix made only on the VM disappears when the VM is rebuilt. The fix belongs in the provisioning code.",
    deep: "In a fuller setup this job would move to an orchestrator (Data Factory, Airflow or Glue) with retries, run history and alerts built in, which you meet in Session 1.6 and Parts 2 and 3. Until then: scripts in Git, deployed by a pipeline, never edited live with vi.",
    say: "Every fix goes back into code: the provisioning script, the image or the IaC, plus an alert so the next failure pages us at 02:20, not at 07:30.",
    tip: "Fix the cause in code.",
    decode: { parts: [{ name: "Follow-ups", share: 100, fields: [f("Root cause", "patch script used mkdir as root", "", true), f("Fix", "install -d -o svc-export -m 750 /data/export", "", true), f("Alert", "no 'export ok' log line by 03:00", "Azure Monitor log alert, Session 1.5.", true)] }],
      raw: "$ git diff\n-mkdir -p /data/export\n+install -d -o svc-export -g svc-export -m 750 /data/export\n$ git commit -am \"export: keep /data/export owned by svc-export after patching\"" } });

  S.push({ n: 13, from: "shell", to: "eng", type: "resp", ms: 0, info: "exit · dashboard refreshed 08:05",
    caption: "You log out. The dashboard refresh at 08:05 shows last night's 41 M plays. You write a three-line incident note: what broke, why, what stops it happening again.",
    why: "Short, blameless incident notes build the team's memory and are great interview stories.",
    deep: "A good note: impact (dashboard empty 02:15 to 08:05), cause (folder ownership changed by patch script), fix and prevention (script fixed, alert added).",
    say: "I describe incidents as impact, cause, fix, prevention, in a few lines.",
    tip: "Write it down.",
    decode: { parts: [{ name: "Incident note", share: 100, fields: [f("Impact", "No plays on dashboard 02:15 to 08:05", "", true), f("Cause", "Export folder owned by root after patching", "", true), f("Prevention", "Script fixed, 03:00 alert added", "", true)] }], raw: "$ exit\nlogout\nConnection to vm-ingest-01 closed." } });

  M.failures = [
    { id: "none", label: "Healthy fix (permissions)", note: "" },
    { id: "disk", label: "Disk full: logs never rotated",
      note: "Different night, different cause: the export log grew for months with no rotation and filled /data.",
      fix: "Free space safely (truncate or compress the old log, delete uploaded exports), add a logrotate rule (daily, rotate 14, compress), alert at 80% disk, and have the script delete local files after a successful upload.",
      patch: {
        4: { info: "No space left on device", caption: "The log's last line is 'No space left on device'.", why: "A full disk makes every write fail, including log writes, so evidence can be thin.",
          decode: fd("2026-11-20 02:15:03 ERROR write /data/export/2026-11-19/part-0003.parquet: No space left on device", "Error", "ENOSPC", "The disk is 100% full.") },
        5: { info: "df -h /data → 100% · du -sh /var/log/export → 27G", caption: "df shows the disk is full; du finds the 27 GB log.", why: "df finds which disk; du finds what is using it." },
        8: { info: "truncate log + add /etc/logrotate.d/export", caption: "You compress and empty the old log and add a logrotate rule so it never grows unbounded again.", why: "Deleting a file a process still has open does not free the space; truncate it or restart the process." }
      } },
    { id: "crlf", label: "Script saved with Windows line endings",
      note: "Someone edited run.sh on Windows and copied it up. Every line now ends with CRLF instead of LF.",
      fix: "Convert with dos2unix (or sed -i 's/\\r$//'), add a .gitattributes rule '*.sh text eol=lf', and deploy scripts from Git through a pipeline instead of copying files by hand.",
      patch: {
        9: { type: "fail", info: "/usr/bin/env: 'bash\\r': No such file or directory", caption: "The re-run fails instantly: Linux reads the first line as 'bash' plus an invisible carriage return.", why: "The error looks like bash is missing, which sends people in the wrong direction.",
          decode: fd("$ sudo -u svc-export /opt/export/run.sh 2026-11-19\n/usr/bin/env: 'bash\\r': No such file or directory\n$ file /opt/export/run.sh\nrun.sh: Bourne-Again shell script, ASCII text executable, with CRLF line terminators", "Cause", "CRLF line endings", "Windows editors end lines with \\r\\n; Linux expects \\n.") },
        10: null, 11: null
      } },
    { id: "noset", label: "Script without set -e: silent partial upload",
      note: "An older version of run.sh had no set -euo pipefail and no check at the end.",
      fix: "Add set -euo pipefail, make check.py the last step and exit non-zero on failure, and alert on the job's exit status rather than on 'did it run'.",
      patch: {
        10: { type: "fail", info: "upload fails for 9 of 24 files (throttled) … script continues", caption: "Nine uploads fail with a throttling error. Without set -e the script just moves on.", why: "Each failed command returned non-zero, but nobody checked." },
        11: { type: "fail", from: "script", to: "fs", info: "rm -rf /data/export/2026-11-19 · echo 'export ok' · exit 0", caption: "The script deletes the local files and prints 'export ok'. cron sees exit 0. The dashboard will show 62% of plays and nobody is alerted.", why: "Silent partial data is worse than a loud failure: people make decisions on wrong numbers." }
      } },
    { id: "keyperm", label: "Your SSH private key is readable by others",
      note: "You copied your key to a new laptop and it got mode 644.",
      fix: "chmod 600 ~/.ssh/id_ed25519 (and 700 for ~/.ssh). On Windows, fix the file's ACL so only you can read it. Never share keys between people.",
      patch: {
        1: [{ n: "0b", from: "eng", to: "bas", type: "fail", at: AM - 60000, ms: 500, info: "UNPROTECTED PRIVATE KEY FILE · permissions 0644",
          caption: "SSH refuses to use a private key that other users on your laptop could read.", why: "A safety check, not a bug. Fix the mode, then connect.", tip: "Keys must be 600.",
          decode: fd("@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @\nPermissions 0644 for '/home/ananya/.ssh/id_ed25519' are too open.\n$ chmod 600 ~/.ssh/id_ed25519", "Fix", "chmod 600", "Owner read/write only.") }, {}]
      } }
  ];

  M.practice = [
    { level: "Easy", task: "Write the octal mode and say who can do what: (a) -rw-r----- on a config file, (b) drwxr-x--- on /data/export, (c) -rw------- on a private key, (d) -rwxr-xr-x on a script.",
      hint1: "r=4, w=2, x=1; add them per group of three.", hint2: "On a directory, x means enter.",
      solution: "(a) 640: owner read/write, group read, others nothing. (b) 750: owner full, group list and enter, others nothing. (c) 600: owner read/write only (SSH requires this). (d) 755: everyone can read and run, only owner can change.",
      why: "Permission errors are daily cloud VM work and a classic screening question." },
    { level: "Medium", task: "Write a crontab line that runs /opt/export/run.sh for yesterday's date at 01:30 IST on a VM whose clock is UTC, logging to /var/log/export/export.log.",
      hint1: "IST is UTC+5:30.", hint2: "In crontab, % must be escaped as \\%.",
      solution: "01:30 IST = 20:00 UTC the previous day. '0 20 * * * /opt/export/run.sh \"$(date -d \"today\" +\\%F)\" >> /var/log/export/export.log 2>&1'. Careful: at 20:00 UTC the IST 'yesterday' is the current UTC date, so use today's UTC date. Better: set CRON_TZ=Asia/Kolkata (supported by cronie and recent cron) or use a systemd timer with OnCalendar and a time zone, and always pass the date explicitly.",
      why: "Time zones and dates in schedules are the source of many missing or doubled reports." },
    { level: "Hard", task: "Write a bash script that lists all storage accounts in your subscription that still allow public blob access, and exits 1 if any exist, so it can run in a pipeline.",
      hint1: "az storage account list returns allowBlobPublicAccess.", hint2: "Use --query with a filter and -o tsv.",
      solution: "#!/usr/bin/env bash\nset -euo pipefail\nbad=$(az storage account list --query \"[?allowBlobPublicAccess==\\`true\\`].name\" -o tsv)\nif [[ -n \"$bad\" ]]; then echo \"Public blob access allowed on: $bad\"; exit 1; fi\necho \"OK: no storage account allows public blob access\"",
      why: "Small CLI guard scripts in a pipeline catch the Session 1.1 public-container mistake before it ships. (Azure Policy does it better at scale; Part 2 Session 2.12.)" },
    { level: "Debug", task: "A cron job works when you run it by hand but fails every night with 'az: command not found'. Why, and how do you fix it?",
      hint1: "cron runs with a minimal environment.", hint2: "Compare echo $PATH in your shell with cron's.",
      solution: "cron uses a minimal PATH (often /usr/bin:/bin), so az in /usr/local/bin or a virtualenv is not found. Fix: use full paths in the script, set PATH at the top of the script or crontab, and test with 'env -i /bin/bash -c /opt/export/run.sh' or as the service account with sudo -u.",
      why: "'Works for me, fails in cron' is a rite of passage. Knowing why saves hours." }
  ];

  M.mistakes = [
    { m: "chmod 777 to make an error go away.", fix: "Find the job's user and fix ownership (chown) with the smallest mode that works (750, 640)." },
    { m: "Testing as yourself, not as the service account.", fix: "sudo -u svc-export … reproduces the real job's permissions and environment." },
    { m: "Scripts without set -euo pipefail.", fix: "Make it the second line of every bash script, and end with a check that exits non-zero." },
    { m: "Hard-coded dates and paths.", fix: "Take the date as an argument so re-runs and backfills are one command." },
    { m: "Secrets in scripts, environment files or shell history.", fix: "Use az login --identity or the instance role; Key Vault or Secrets Manager for third-party keys (Session 1.4)." },
    { m: "Editing scripts live on the VM.", fix: "Keep them in Git and deploy them; the next rebuild otherwise loses your fix." },
    { m: "No log rotation.", fix: "logrotate (or the journal's limits) and a disk alert at 80%." }
  ];

  M.daily = [
    { p: "A notebook or job 'cannot find' a file that you can see.", fix: "Different user or different machine. Check whoami, the path, and the job identity's permissions." },
    { p: "You need the resource IDs of all VMs tagged env=prod for a script.", fix: "az vm list --query \"[?tags.env=='prod'].id\" -o tsv (aws ec2 describe-instances --filters Name=tag:env,Values=prod --query 'Reservations[].Instances[].InstanceId' --output text)." },
    { p: "A job's log says success but data is missing.", fix: "Check the script for set -e and for commands whose failures are ignored (|| true, pipes). Add a row-count check." },
    { p: "Cloud Shell disconnected in the middle of a long copy.", fix: "Run long jobs on a VM or in a pipeline, or use nohup/tmux; Cloud Shell times out when idle." },
    { p: "You need to run a command on 30 VMs.", fix: "az vm run-command or AWS SSM Run Command instead of SSH into each one; better, fix the image." }
  ];

  M.interview = [
    { q: "A scheduled job on a Linux VM failed overnight. How do you investigate?",
      a: "I log in through Bastion or Session Manager, check the job's log and the system journal for the last error and its time, then the usual suspects: disk (df -h), permissions (compare the job's user with owner and mode of its paths), environment (cron's minimal PATH), and recent changes like patches or deployments. I reproduce by running the script as the service account with the same arguments, fix the cause in code, re-run idempotently for the missed date, and add an alert on the job's exit status.",
      followUp: "How would you make sure you hear about it at 02:20 next time? (Alert on non-zero exit or on a missing success log line by a deadline.)" },
    { q: "Explain Linux file permissions and how you would give a service access to a folder.",
      a: "Each file has an owner, a group and rwx bits for owner, group and others; r=4, w=2, x=1, and on directories x means enter. To give a service access I run it as a dedicated account, make that account (or a group it belongs to) the owner with chown, and set the narrowest mode, like 750 for its folder and 640 for config, never 777.",
      trap: "Trap: chmod 777. It works and it is wrong: every user and process can read and change the data." },
    { q: "What does set -euo pipefail do, and why do you use it?",
      a: "-e exits on the first failing command, -u treats unset variables as errors, -o pipefail makes a pipeline fail if any command in it fails. Together they stop a script from carrying on after an error and reporting success with partial results.",
      followUp: "Any pitfalls? (Commands in if conditions or with || are exempt; you still need explicit checks for results.)" },
    { q: "How do you use the cloud CLIs in automation?",
      a: "Non-interactively with an identity: az login --identity or a service principal with federated credentials in pipelines, the instance or task role on AWS. I filter output with --query (JMESPath), pick -o tsv or --output text to capture values, add --only-show-errors, and keep the script in Git. For anything that describes desired infrastructure I use IaC instead of a long CLI script.",
      followUp: "When would you choose Python over bash? (Parsing data, retries, tests, or longer logic; the SDKs instead of the CLI.)" },
    { q: "Why should a scheduled data script be idempotent?",
      a: "Because jobs get retried and backfilled. If running it twice for the same date gives the same result, with fixed output paths, overwrite or merge semantics and no blind appends, a retry can never double-count plays. That makes recovery a single safe command.",
      followUp: "How do you make an upload idempotent? (Deterministic paths per date, overwrite, or write to a temp prefix and swap.)" }
  ];

  M.spoken60 = "Most cloud servers run Linux and most cloud work is done from a shell and a CLI, so I treat both as core skills. When a job fails I log in through Bastion or Session Manager, read the log's last error, then check disk, permissions, environment and recent changes. I fix permissions by giving the service account ownership with the narrowest mode, never 777. My scripts start with set -euo pipefail, take the date as an argument so re-runs are safe, sign in with a managed identity instead of a key, use --query and -o tsv for predictable output, and end with a check that exits non-zero when the data looks wrong, so the scheduler and alerts notice. And every fix goes back into Git and the provisioning code, not just onto the VM.";

  M.glossary = [
    { term: "Shell", plain: "The program that runs the commands you type.", formal: "A command interpreter such as bash or zsh.", example: "ananya@vm-ingest-01:~$" },
    { term: "Permissions (rwx)", plain: "Who may read, write or run a file.", formal: "Mode bits for owner, group, other; octal r=4 w=2 x=1.", example: "750 on /data/export." },
    { term: "Service account", plain: "A non-human user that a job runs as.", formal: "A system account, typically without login shell, owning a service's files.", example: "svc-export." },
    { term: "sudo", plain: "Run one command as another user, usually root.", formal: "Privilege delegation controlled by /etc/sudoers.", example: "sudo -u svc-export run.sh." },
    { term: "cron", plain: "Runs commands on a schedule.", formal: "Time-based job scheduler with five time fields.", example: "15 2 * * *." },
    { term: "Exit code", plain: "A number a command returns: 0 is success.", formal: "Process termination status 0-255.", example: "sys.exit(1) on a failed check." },
    { term: "set -euo pipefail", plain: "Make bash stop on errors.", formal: "errexit, nounset and pipefail shell options.", example: "Line 2 of run.sh." },
    { term: "Idempotent", plain: "Running twice gives the same result as once.", formal: "An operation whose repeated application does not change the result beyond the first.", example: "Re-running the export for 2026-11-19." },
    { term: "journalctl", plain: "Reads logs of systemd services.", formal: "Query tool for the systemd journal.", example: "journalctl -u export.service --since today." },
    { term: "logrotate", plain: "Stops log files from growing forever.", formal: "Rotates, compresses and removes logs on a schedule.", example: "daily, rotate 14, compress." },
    { term: "JMESPath (--query)", plain: "Filter language for CLI JSON output.", formal: "Query language used by az and aws --query.", example: "\"[?tags.env=='prod'].name\"" },
    { term: "Managed identity login", plain: "The VM signs in as itself, no password.", formal: "az login --identity obtains tokens from the instance metadata service.", example: "Upload to the lake in run.sh." },
    { term: "CRLF vs LF", plain: "Windows vs Linux line endings.", formal: "\\r\\n vs \\n line terminators.", example: "'bash\\r: No such file'." }
  ];

  M.flashcards = [
    { q: "Octal for rwxr-x---?", a: "750." },
    { q: "Mode for an SSH private key?", a: "600." },
    { q: "On a directory, what does x mean?", a: "May enter (cd into) it." },
    { q: "Cron fields in order?", a: "minute hour day-of-month month day-of-week." },
    { q: "What does 2>&1 do?", a: "Sends errors to the same place as normal output." },
    { q: "set -e, -u, -o pipefail?", a: "Stop on error, error on unset variable, fail if any pipe stage fails." },
    { q: "Exit code for success?", a: "0." },
    { q: "Find what fills a disk?", a: "df -h (which disk), du -sh * (what is big)." },
    { q: "Run a command as svc-export?", a: "sudo -u svc-export COMMAND." },
    { q: "Why does a script work by hand but not in cron?", a: "Different user, minimal PATH, different working directory or time zone." },
    { q: "Capture one value from az into a variable?", a: "VAR=$(az … --query field -o tsv)." },
    { q: "Run a command on a VM without SSH?", a: "az vm run-command invoke / AWS SSM Run Command." }
  ];

  M.cheatsheet = [
    "Who/where:  whoami · hostname · pwd · uptime · df -h · du -sh *",
    "Logs:       tail -n 50 F · tail -f F · grep -i error F · journalctl -u SVC --since today",
    "Perms:      ls -l · chown user:group P · chmod 750 dir · 640 config · 600 key · never 777",
    "As user:    sudo -u svc-export CMD",
    "cron:       m h dom mon dow CMD >> LOG 2>&1   (escape % as \\%)",
    "bash:       #!/usr/bin/env bash · set -euo pipefail · \"$VAR\" · ${1:?usage}",
    "Python:     argparse · pathlib · sys.exit(1) on failure",
    "az:         az login --identity · --query \"[?x=='y'].name\" · -o tsv · --only-show-errors",
    "aws:        role creds automatic · --query 'A[].B' · --output text · aws s3 sync"
  ];

  M.checklist = [
    { kind: "Explain", text: "Owner, group, other and octal modes, and why the job got 'Permission denied'" },
    { kind: "Explain", text: "What set -euo pipefail and exit codes protect against" },
    { kind: "Do", text: "Read logs, check disk and fix ownership on a Linux VM" },
    { kind: "Do", text: "Write a cron line and a bash script that fails loudly" },
    { kind: "Do", text: "Use az or aws CLI with --query and -o tsv in a script" },
    { kind: "Debug", text: "Explain 'works by hand, fails in cron'" }
  ];

  M.summary = [
    "Cloud VMs are Linux and cloud work is CLI-first; every lab and incident from here uses a shell.",
    "Permissions are owner, group, other with r=4 w=2 x=1. Fix ownership for the service account; never 777.",
    "When a job fails: log, disk, permissions, environment, recent changes; reproduce as the job's user.",
    "Scripts: set -euo pipefail, arguments not hard-coded values, idempotent, identity not keys, a final check that exits non-zero.",
    "az and aws are API clients: login with an identity, --query to filter, -o tsv into variables.",
    "Fix the cause in code (image, provisioning, Git) and alert on failure, not on 'it ran'."
  ];

  M.teachBack = "In chat, explain in your own words why the export worked when you ran it but failed at 02:15, and why the 'no set -e' version is worse than the version that failed loudly. Then write the crontab line for 03:45 every Monday.";

  M.next = { id: "s4", label: "Session 1.4", how: "Take the checkpoint quiz, send me your score and Lab 1.3 output, then say \"next\".", title: "Identity and security", text: "Next: the 'az login --identity' line in run.sh. Authentication vs authorisation, users, groups, service principals and managed identities, roles and least privilege, MFA, Key Vault, and why an account key in Git is the worst leak of all. It opens with recall questions from 1.1 to 1.3." };

  M.compare = {
    tables: [
      { title: "Tasks you will do weekly, Linux vs az vs aws",
        head: ["Task", "Linux", "Azure CLI", "AWS CLI"],
        rows: [
          ["Who am I", "whoami; id", "az account show", "aws sts get-caller-identity"],
          ["List things", "ls -l", "az vm list -o table", "aws ec2 describe-instances --output table"],
          ["Filter output", "grep, awk", "--query \"[?location=='centralindia'].name\"", "--query 'Reservations[].Instances[].InstanceId'"],
          ["Copy to storage", "cp, rsync", "az storage blob upload-batch / azcopy", "aws s3 cp / aws s3 sync"],
          ["Run on a VM without SSH", "n/a", "az vm run-command invoke", "aws ssm send-command"],
          ["Log in as the workload", "n/a", "az login --identity", "automatic from the instance role (IMDS)"],
          ["Browser shell", "n/a", "Azure Cloud Shell", "AWS CloudShell"]
        ] },
      { title: "Permission modes worth memorising",
        head: ["Mode", "Symbolic", "Use for"],
        rows: [["600", "-rw-------", "SSH private keys, secret files"], ["640", "-rw-r-----", "Config readable by the service's group"], ["644", "-rw-r--r--", "Public files, scripts others may read"], ["700", "drwx------", "~/.ssh, private folders"], ["750", "drwxr-x---", "Service data folders like /data/export"], ["755", "rwxr-xr-x", "Executables and shared folders"], ["777", "rwxrwxrwx", "Never in production"]] },
      { title: "bash, Python or an orchestrator?",
        head: ["Need", "bash", "Python", "Orchestrator (ADF, Airflow, Glue, Fabric pipelines)"],
        rows: [
          ["Glue a few CLI commands", "Best", "OK", "Overkill"],
          ["Parse JSON/CSV/Parquet, call APIs with retries", "Painful", "Best", "Calls Python"],
          ["Dependencies between many jobs, run history, alerts", "No", "Hand-built", "Best"],
          ["Tests", "Hard", "pytest", "Per-task tests"],
          ["Where it runs", "One VM", "VM, container, function", "Managed service"]
        ] },
      { title: "Where to look when a job fails",
        head: ["Symptom", "Look at", "Command"],
        rows: [["Permission denied", "Owner/mode vs job user", "ls -ld PATH; id USER"], ["No space left", "Disk usage", "df -h; du -sh /var/log/*"], ["command not found in cron", "PATH", "env in cron vs shell"], ["bash\\r not found", "Line endings", "file run.sh; dos2unix"], ["403 from storage", "Identity and network", "az account show; nslookup (Session 1.2)"], ["Ran but data short", "Ignored errors", "set -e; exit codes; row checks"]] }
    ]
  };

  M.lab = {
    title: "Lab 1.3 · A safe export script in Cloud Shell",
    time: "about 30 minutes · ₹0 (Cloud Shell without storage; one tiny storage account deleted at the end)",
    intro: "You will practise permissions, write a script that fails loudly, a Python check with an exit code, a crontab line, and use the az CLI with --query and -o tsv to upload to storage with your own identity. Everything runs in Azure Cloud Shell, so no VM and no cost.",
    steps: [
      { t: "Budget check", body: "Confirm your ₹500 budget with alerts still exists (Cost Management → Budgets)." },
      { t: "Permissions playground", body: "Create a folder and file, change modes and predict the ls -l output before you press Enter.",
        code: "mkdir -p ~/lab13/export && cd ~/lab13\necho \"secret\" > key.txt\nchmod 600 key.txt; ls -l key.txt\nchmod 750 export; ls -ld export\nstat -c '%a %A %U:%G %n' key.txt export" },
      { t: "Fake export data", body: "Make 3 small CSV 'parts' for a date.",
        code: "D=2026-11-19; mkdir -p export/$D\nfor i in 0 1 2; do python3 -c \"print('event_id,title_id');[print(f'e$i-{n},ipl-final') for n in range(1000)]\" > export/$D/part-$i.csv; done\nls -l export/$D" },
      { t: "The check (Python, exit code)", body: "Save as check.py. It fails if there are not exactly 3 files or fewer than 2,500 rows.",
        code: "cat > check.py <<'EOF'\nimport sys, pathlib\nd = pathlib.Path(sys.argv[1])\nfiles = sorted(d.glob('*.csv'))\nrows = sum(sum(1 for _ in open(f)) - 1 for f in files)\nok = len(files) == 3 and rows >= 2500\nprint(('OK' if ok else 'FAIL'), 'files=', len(files), 'rows=', rows)\nsys.exit(0 if ok else 1)\nEOF\npython3 check.py export/2026-11-19; echo \"exit code: $?\"" },
      { t: "A storage account to upload to", body: "Use your own identity. Your Owner role alone does not include data access (Session 1.4 explains why), so give yourself Storage Blob Data Contributor on this account only.",
        code: "az group create -n rg-cloud-s13 -l centralindia --tags course=cloud session=1.3\nSA=stlab13$RANDOM\naz storage account create -n $SA -g rg-cloud-s13 -l centralindia --sku Standard_LRS --allow-blob-public-access false\nME=$(az ad signed-in-user show --query id -o tsv)\nSCOPE=$(az storage account show -n $SA -g rg-cloud-s13 --query id -o tsv)\naz role assignment create --assignee $ME --role \"Storage Blob Data Contributor\" --scope $SCOPE\naz storage container create --account-name $SA -n bronze --auth-mode login   # retry after a minute if 403" },
      { t: "run.sh that fails loudly", body: "Save, make executable, run it. Then break it on purpose: delete one part file and run again. Check that it stops and exits non-zero.",
        code: "cat > run.sh <<'EOF'\n#!/usr/bin/env bash\nset -euo pipefail\nDATE=\"${1:?usage: run.sh YYYY-MM-DD}\"; SA=\"${2:?storage account}\"\npython3 check.py \"export/$DATE\"\naz storage blob upload-batch --account-name \"$SA\" --auth-mode login -d bronze \\\n  --destination-path \"play_events/date=$DATE\" -s \"export/$DATE\" --overwrite --only-show-errors -o none\nN=$(az storage blob list --account-name \"$SA\" --auth-mode login -c bronze --prefix \"play_events/date=$DATE/\" --query \"length(@)\" -o tsv)\necho \"$(date -Is) export ok date=$DATE blobs=$N\"\nEOF\nchmod 750 run.sh\n./run.sh 2026-11-19 $SA; echo \"exit: $?\"\nrm export/2026-11-19/part-2.csv; ./run.sh 2026-11-19 $SA; echo \"exit: $?\"" },
      { t: "Write the cron line (no need to install it)", body: "Cloud Shell does not keep cron running, so just write the line: run.sh for yesterday's date at 02:15 IST on a VM set to UTC, appending to /var/log/export/export.log. Check it on crontab.guru." },
      { t: "Clean up", body: "Delete the resource group and the lab folder.",
        code: "az group delete -n rg-cloud-s13 --yes --no-wait\nrm -rf ~/lab13\naz group list --query \"[?starts_with(name,'rg-cloud')].name\" -o tsv" }
    ],
    done: "Send in chat: the stat output for key.txt and export, both exit codes from run.sh (good run and broken run), your cron line, and confirmation the group is deleted."
  };

  M.quiz = {
    pass: 5,
    items: [
      { q: "A job running as svc-etl gets 'Permission denied' writing to /data/out (drwxr-xr-x root root). What is the right fix?",
        options: ["chmod 777 /data/out", "chown svc-etl /data/out (keep mode 755 or 750)", "Run the job as root"], answer: 1,
        explain: "Give the job's account ownership and keep a narrow mode. 777 opens the folder to every user; running as root removes all protection." },
      { q: "Which crontab line runs at 06:00 every Monday?",
        options: ["0 6 * * 1", "6 0 * * 1", "0 6 1 * *"], answer: 0,
        explain: "minute 0, hour 6, any day of month, any month, day of week 1 (Monday). '0 6 1 * *' is the 1st of every month." },
      { q: "In a script with set -euo pipefail, 'cat missing.csv | wc -l' runs. What happens?",
        options: ["wc prints 0 and the script continues", "The pipe fails because cat failed, so the script stops", "Nothing; pipes are ignored"], answer: 1,
        explain: "pipefail makes the pipe's status non-zero if any stage fails; set -e then stops the script." },
      { q: "Best way for a script on an Azure VM to authenticate the az CLI?",
        options: ["az login with your username and password in the script", "az login --identity using the VM's managed identity", "Store the storage account key in a .env file"], answer: 1,
        explain: "A managed identity gives tokens without any stored secret. Passwords and keys in files leak (Session 1.4)." },
      { q: "You want just the names of VMs in centralindia, one per line, for a loop. Which az options?",
        options: ["-o table", "--query \"[?location=='centralindia'].name\" -o tsv", "--verbose"], answer: 1,
        explain: "--query filters the JSON and -o tsv prints plain values, ideal for loops and variables." },
      { q: "'Works when I run it, fails in cron with command not found'. Most likely cause?",
        options: ["cron is broken", "cron's minimal PATH does not include the tool's folder", "The VM ran out of memory"], answer: 1,
        explain: "cron runs with a small environment. Use full paths or set PATH in the script or crontab." }
    ]
  };
})();
