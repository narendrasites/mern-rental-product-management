"use client";

export default function AdminDashboardWrapper() {
  return (
    <>
      <div className=" p-2 ">
        <div className="mb-5 bg-[#5c1445] text-white p-4 rounded-md">
          <h5 className="text-[19px] font-bold mb-0">Dashboard</h5>
          <p className="text-[14px] ">
            Welcome back! Here's your Dashboard activity overview.
          </p>
        </div>

        <div className=" grid grid-cols-1 gap-6">
          {/* Full-width Approve / Block Users table */}
          <div className="bg-white rounded-xl p-6  overflow-x-auto">
            <h4 className="font-semibold text-lg mb-4 text-gray-700">
              Approve / Block Users
            </h4>

            <table className="min-w-full text-sm text-left text-gray-700 rounded-md">
              <thead className="bg-gray-100 text-gray-600">
                <tr>
                  <th className="px-4 py-2 whitespace-nowrap">Name</th>
                  <th className="px-4 py-2 whitespace-nowrap">Email</th>
                  <th className="px-4 py-2 whitespace-nowrap">Role</th>
                  <th className="px-4 py-2 text-right whitespace-nowrap">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    Ravi Kumar
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    ravi@example.com
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    Frontend Developer
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <button className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">
                      Approve
                    </button>
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    Neha Sharma
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    neha@example.com
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    Backend Developer
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <button className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full">
                      Block
                    </button>
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    Aman Verma
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    aman@example.com
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    UI/UX Designer
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <button className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full">
                      Block
                    </button>
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    Priya Singh
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    priya@example.com
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    QA Engineer
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <button className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">
                      Approve
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
