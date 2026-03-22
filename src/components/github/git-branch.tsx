import {ArrowBigLeftDash, GitBranch} from "lucide-react";

type GitBranchBoxProps = {
    branchName: string;
};

export const GitBranchBox = ({ branchName }: GitBranchBoxProps) => {
    return (
        <div
            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium text-muted-foreground">
            <GitBranch size={10} className="shrink-0" />
            <span className="truncate font-mono">{branchName}</span>
        </div>
    );
};

type MergeBranchesBoxProps = {
    baseBranchName: string;
    headBranchName: string;
}

export const MergeBranchesBox = ({ baseBranchName, headBranchName }: MergeBranchesBoxProps) => {
    return (
        <div className="flex flex-wrap items-center gap-1">
            <GitBranchBox branchName={baseBranchName} />
            <ArrowBigLeftDash size={12} />
            <GitBranchBox branchName={headBranchName} />
        </div>
    )
}
