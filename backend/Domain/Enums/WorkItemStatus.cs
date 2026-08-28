using System;
using System.Collections.Generic;
using System.Text;

namespace Domain.Enums
{
    public enum WorkItemStatus
    {
        Backlog = 1,
        Todo = 2,
        InProgress = 3,
        InReview = 4,
        Done = 5,
        Canceled = 6
    }
}
