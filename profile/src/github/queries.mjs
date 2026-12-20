export const USER_META = `query($login:String!){
  user(login:$login){
    createdAt
    followers{totalCount}
    following{totalCount}
  }
}`;

export const CONTRIB_YEAR = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){
    contributionsCollection(from:$from,to:$to){
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}
    }
  }
}`;

export const CONTRIB_RECENT = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){
    contributionsCollection(from:$from,to:$to){
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}
      commitContributionsByRepository(maxRepositories:100){
        contributions{totalCount}
        repository{isPrivate languages(first:8,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
      }
    }
  }
}`;

export const REPOS_PAGE = `query($login:String!,$cursor:String){
  user(login:$login){
    repositories(first:100,after:$cursor,ownerAffiliations:OWNER,orderBy:{field:STARGAZERS,direction:DESC}){
      totalCount
      pageInfo{hasNextPage endCursor}
      nodes{name isPrivate isFork stargazerCount forkCount pushedAt url description homepageUrl
        primaryLanguage{name}
        languages(first:8,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
    }
  }
}`;

export const REPO_META = `query($owner:String!,$name:String!){
  repository(owner:$owner,name:$name){
    stargazerCount forkCount primaryLanguage{name} pushedAt
  }
}`;

export const CONTRIB_TOTAL = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions}}}
}`;

export const OSS_PRS = `query($q:String!,$cursor:String){
  search(query:$q,type:ISSUE,first:100,after:$cursor){
    issueCount
    pageInfo{hasNextPage endCursor}
    nodes{... on PullRequest{merged repository{nameWithOwner isPrivate url owner{login}}}}
  }
}`;
